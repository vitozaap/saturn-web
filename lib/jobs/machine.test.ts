import { afterEach, beforeEach, describe, expect, it, vi } from "vitest"
import { createActor, fromCallback, fromPromise, type AnyActorLogic } from "xstate"

import type { Compression } from "@/lib/types"
import { uploaderMachine, type CompressionParams } from "@/components/compress/upload/uploader/machine"
import { createJobMachine, RECONNECT_WINDOW_MS, type CreatedJob, type JobEvents, type UploadFileInput } from "./machine"

type Job = { id: string; outputSize: string }
type Params = { target: string }
type Send = (event: JobEvents<Job, Params>) => void

const MESSAGES = {
    streamLost: "stream lost",
    failed: "job failed",
    expired: "job expired",
    downloadFailed: "download failed",
}

const file = new File(["video"], "clip.mov", { type: "video/quicktime" })

/**
 * Fake actors that hand the test the `sendBack` of each upload/stream, so it
 * can play the XHR and the SSE by hand. Counts how many streams were opened
 * and closed (RECONNECT must swap the EventSource).
 */
function harness<TJob = Job, TParams = Params>(overrides: Record<string, AnyActorLogic> = {}) {
    const io = {
        upload: null as Send | null,
        stream: null as Send | null,
        streamsOpened: 0,
        streamsClosed: 0,
        uploadsAborted: 0,
        created: [] as unknown[],
    }
    const actors = {
        createJob: fromPromise(async ({ input }: { input: { file: File; params: TParams } }): Promise<CreatedJob> => {
            io.created.push(input)
            return { jobId: "job-1", uploadUrl: "https://s3.test/put", contentType: "video/quicktime" }
        }),
        uploadFile: fromCallback<JobEvents<TJob, TParams>, UploadFileInput>(({ sendBack }) => {
            io.upload = sendBack as unknown as Send
            return () => {
                io.uploadsAborted++
            }
        }),
        confirmUpload: fromPromise<void, { jobId: string }>(async () => undefined),
        streamJob: fromCallback<JobEvents<TJob, TParams>, { jobId: string }>(({ sendBack }) => {
            io.stream = sendBack as unknown as Send
            io.streamsOpened++
            return () => {
                io.streamsClosed++
            }
        }),
        download: fromPromise<string, { jobId: string }>(async () => "https://s3.test/get"),
        ...overrides,
    }
    return { io, actors }
}

function start({ cancelableUpload = false, overrides = {} as Record<string, AnyActorLogic> } = {}) {
    const machine = createJobMachine<Job, Params>({
        initialParams: { target: "MP4" },
        cancelableUpload,
        messages: MESSAGES,
        // Never reached: every actor is replaced below.
        api: {
            create: () => Promise.reject(new Error("unused")),
            confirm: () => Promise.reject(new Error("unused")),
            stream: () => {
                throw new Error("unused")
            },
            parseEvent: () => {
                throw new Error("unused")
            },
            download: () => Promise.reject(new Error("unused")),
        },
    })
    const { io, actors } = harness(overrides)
    const actor = createActor(machine.provide({ actors })).start()
    return { actor, io }
}

/** Flushes the promise actors (create, confirm, download). */
const settle = () => vi.advanceTimersByTimeAsync(0)

async function toProcessing(cancelableUpload = false) {
    const run = start({ cancelableUpload })
    run.actor.send({ type: "SUBMIT", file, params: { target: "WEBM" } })
    await settle()
    run.io.upload!({ type: "UPLOAD_PROGRESS", percent: 42.5 })
    run.io.upload!({ type: "UPLOAD_DONE" })
    await settle()
    return run
}

beforeEach(() => {
    vi.useFakeTimers()
})

afterEach(() => {
    vi.useRealTimers()
})

describe("createJobMachine", () => {
    it("runs the happy path from SUBMIT to completed and emits the download URL", async () => {
        const { actor, io } = start()
        expect(actor.getSnapshot().value).toBe("idle")

        actor.send({ type: "SUBMIT", file, params: { target: "WEBM" } })
        expect(actor.getSnapshot().value).toBe("creating")
        await settle()
        expect(io.created).toEqual([{ file, params: { target: "WEBM" } }])
        expect(actor.getSnapshot().value).toBe("uploading")
        expect(actor.getSnapshot().context).toMatchObject({ jobId: "job-1", contentType: "video/quicktime" })

        io.upload!({ type: "UPLOAD_PROGRESS", percent: 42.5 })
        expect(actor.getSnapshot().context.uploadedPercent).toBe(42.5)

        io.upload!({ type: "UPLOAD_DONE" })
        expect(actor.getSnapshot().value).toBe("confirming")
        await settle()
        expect(actor.getSnapshot().value).toEqual({ processing: "streaming" })

        io.stream!({ type: "STATUS", status: "QUEUED", progress: null, job: null })
        expect(actor.getSnapshot().context).toMatchObject({ streamStatus: "QUEUED", progress: null })

        io.stream!({ type: "STATUS", status: "PROCESSING", progress: 40, job: null })
        expect(actor.getSnapshot().context.progress).toBe(40)

        const job = { id: "job-1", outputSize: "10" }
        io.stream!({ type: "STATUS", status: "COMPLETED", progress: null, job })
        expect(actor.getSnapshot().value).toBe("completed")
        expect(actor.getSnapshot().context).toMatchObject({ job, progress: null })
        expect(io.streamsClosed).toBe(1)

        const downloads: string[] = []
        actor.on("download", ({ url }) => downloads.push(url))
        actor.send({ type: "DOWNLOAD" })
        expect(actor.getSnapshot().value).toBe("downloading")
        await settle()
        expect(actor.getSnapshot().value).toBe("completed")
        expect(downloads).toEqual(["https://s3.test/get"])
    })

    it("keeps progress null (indeterminate bar) while PROCESSING has no %", async () => {
        const { actor, io } = await toProcessing()
        io.stream!({ type: "STATUS", status: "PROCESSING", progress: null, job: null })
        expect(actor.getSnapshot().context).toMatchObject({ streamStatus: "PROCESSING", progress: null })
    })

    it("goes reconnecting on STREAM_ERROR and back to streaming on the next STATUS", async () => {
        const { actor, io } = await toProcessing()
        io.stream!({ type: "STATUS", status: "PROCESSING", progress: 30, job: null })

        io.stream!({ type: "STREAM_ERROR" })
        expect(actor.getSnapshot().value).toEqual({ processing: "reconnecting" })
        // The last reading stays on screen while reconnecting.
        expect(actor.getSnapshot().context.progress).toBe(30)

        io.stream!({ type: "STATUS", status: "PROCESSING", progress: 55, job: null })
        expect(actor.getSnapshot().value).toEqual({ processing: "streaming" })
        expect(actor.getSnapshot().context.progress).toBe(55)
        // Same EventSource: leaving reconnecting does not reopen the stream.
        expect(io.streamsOpened).toBe(1)
    })

    it("gives up after the reconnect window, and repeated errors do not restart it", async () => {
        const { actor, io } = await toProcessing()
        io.stream!({ type: "STREAM_ERROR" })

        await vi.advanceTimersByTimeAsync(RECONNECT_WINDOW_MS - 1_000)
        io.stream!({ type: "STREAM_ERROR" })
        expect(actor.getSnapshot().value).toEqual({ processing: "reconnecting" })

        await vi.advanceTimersByTimeAsync(1_000)
        expect(actor.getSnapshot().value).toBe("error")
        expect(actor.getSnapshot().context).toMatchObject({ error: "stream lost", failedStep: "processing" })
    })

    it("never gives up while the browser is offline, and reconnects on `online`", async () => {
        const onLine = vi.spyOn(navigator, "onLine", "get").mockReturnValue(false)
        const { actor, io } = await toProcessing()
        io.stream!({ type: "STREAM_ERROR" })

        await vi.advanceTimersByTimeAsync(RECONNECT_WINDOW_MS * 4)
        expect(actor.getSnapshot().value).toEqual({ processing: "reconnecting" })

        onLine.mockReturnValue(true)
        window.dispatchEvent(new Event("online"))
        expect(io.streamsOpened).toBe(2)
        expect(actor.getSnapshot().value).toEqual({ processing: "streaming" })
        // The first event of the new stream is the current state: a COMPLETED missed while offline is recovered.
        io.stream!({ type: "STATUS", status: "COMPLETED", progress: null, job: { id: "job-1", outputSize: "1" } })
        expect(actor.getSnapshot().value).toBe("completed")
    })

    it("ignores `online` when the stream is healthy", async () => {
        const { io } = await toProcessing()
        window.dispatchEvent(new Event("online"))
        expect(io.streamsOpened).toBe(1)
    })

    it("RECONNECT reopens the stream and restarts the window", async () => {
        const { actor, io } = await toProcessing()
        io.stream!({ type: "STREAM_ERROR" })
        await vi.advanceTimersByTimeAsync(RECONNECT_WINDOW_MS - 1_000)

        actor.send({ type: "RECONNECT" })
        expect(io.streamsClosed).toBe(1)
        expect(io.streamsOpened).toBe(2)
        expect(actor.getSnapshot().value).toEqual({ processing: "streaming" })

        io.stream!({ type: "STREAM_ERROR" })
        await vi.advanceTimersByTimeAsync(RECONNECT_WINDOW_MS - 1_000)
        expect(actor.getSnapshot().value).toEqual({ processing: "reconnecting" })
    })

    it("ignores RECONNECT while the stream is healthy", async () => {
        const { actor, io } = await toProcessing()
        actor.send({ type: "RECONNECT" })
        expect(io.streamsOpened).toBe(1)
    })

    it.each([
        ["FAILED", "job failed"],
        ["EXPIRED", "job expired"],
    ] as const)("goes to error on %s, and RETRY reruns with the same file and params", async (status, message) => {
        const { actor, io } = await toProcessing()
        io.stream!({ type: "STATUS", status, progress: null, job: null })
        expect(actor.getSnapshot().value).toBe("error")
        expect(actor.getSnapshot().context).toMatchObject({ error: message, failedStep: "processing" })

        actor.send({ type: "RETRY" })
        expect(actor.getSnapshot().value).toBe("creating")
        // clearRun wipes the run but keeps its inputs.
        expect(actor.getSnapshot().context).toMatchObject({
            file,
            params: { target: "WEBM" },
            jobId: null,
            error: null,
            failedStep: null,
            uploadedPercent: 0,
        })
        await settle()
        expect(io.created).toHaveLength(2)
        expect(io.created[1]).toEqual({ file, params: { target: "WEBM" } })
    })

    it("keeps the FAILED row so the tool can read the worker's reason", async () => {
        const { actor, io } = await toProcessing()
        const row = { id: "job-1", outputSize: "0", error: "O vídeo não tem áudio." }
        io.stream!({ type: "STATUS", status: "FAILED", progress: null, job: row })
        expect(actor.getSnapshot().context).toMatchObject({ failure: "failed", job: row })
    })

    it("RESUME follows the same job after a lost stream, without re-uploading", async () => {
        const { actor, io } = await toProcessing()
        io.stream!({ type: "STREAM_ERROR" })
        await vi.advanceTimersByTimeAsync(RECONNECT_WINDOW_MS)
        expect(actor.getSnapshot().context).toMatchObject({ failure: "stream", error: "stream lost" })

        actor.send({ type: "RESUME" })
        expect(actor.getSnapshot().value).toEqual({ processing: "streaming" })
        expect(actor.getSnapshot().context).toMatchObject({ failure: null, error: null, jobId: "job-1" })
        expect(io.created).toHaveLength(1)
        expect(io.streamsOpened).toBe(2)
    })

    it("RESUME does nothing after a real failure", async () => {
        const { actor, io } = await toProcessing()
        io.stream!({ type: "STATUS", status: "FAILED", progress: null, job: null })
        actor.send({ type: "RESUME" })
        expect(actor.getSnapshot().value).toBe("error")
    })

    it("marks create, upload and confirm failures as the upload step", async () => {
        const failing = start({
            overrides: { createJob: fromPromise(async () => Promise.reject(new Error("no session"))) },
        })
        failing.actor.send({ type: "SUBMIT", file, params: { target: "MP4" } })
        await settle()
        expect(failing.actor.getSnapshot().context).toMatchObject({ error: "no session", failedStep: "upload" })

        const { actor, io } = start()
        actor.send({ type: "SUBMIT", file, params: { target: "MP4" } })
        await settle()
        io.upload!({ type: "UPLOAD_ERROR", message: "network" })
        expect(actor.getSnapshot().value).toBe("error")
        expect(actor.getSnapshot().context).toMatchObject({ error: "network", failedStep: "upload", failure: "upload" })
    })

    it("RESET from error or completed returns to a blank idle", async () => {
        const { actor, io } = await toProcessing()
        io.stream!({ type: "STATUS", status: "FAILED", progress: null, job: null })
        actor.send({ type: "RESET" })
        expect(actor.getSnapshot().value).toBe("idle")
        expect(actor.getSnapshot().context).toMatchObject({ file: null, params: { target: "MP4" }, jobId: null })
    })

    it("notifies when the download URL cannot be generated", async () => {
        const run = start({ overrides: { download: fromPromise(async () => Promise.reject(new Error("x"))) } })
        run.actor.send({ type: "SUBMIT", file, params: { target: "MP4" } })
        await settle()
        run.io.upload!({ type: "UPLOAD_DONE" })
        await settle()
        run.io.stream!({ type: "STATUS", status: "COMPLETED", progress: null, job: { id: "job-1", outputSize: "1" } })

        const notes: string[] = []
        run.actor.on("notify", ({ message }) => notes.push(message))
        run.actor.send({ type: "DOWNLOAD" })
        await settle()
        expect(run.actor.getSnapshot().value).toBe("completed")
        expect(notes).toEqual(["download failed"])
    })

    describe("CANCEL", () => {
        it("aborts the upload when the tool allows it", async () => {
            const { actor, io } = start({ cancelableUpload: true })
            actor.send({ type: "SUBMIT", file, params: { target: "MP4" } })
            await settle()
            expect(actor.getSnapshot().can({ type: "CANCEL" })).toBe(true)
            actor.send({ type: "CANCEL" })
            expect(actor.getSnapshot().value).toBe("idle")
            expect(io.uploadsAborted).toBe(1)
        })

        it("does not exist when the tool forbids it (converter)", async () => {
            const { actor } = start({ cancelableUpload: false })
            actor.send({ type: "SUBMIT", file, params: { target: "MP4" } })
            await settle()
            expect(actor.getSnapshot().can({ type: "CANCEL" })).toBe(false)
            actor.send({ type: "CANCEL" })
            expect(actor.getSnapshot().value).toBe("uploading")
        })

        it("is never available once the job is queued", async () => {
            const { actor } = await toProcessing(true)
            expect(actor.getSnapshot().can({ type: "CANCEL" })).toBe(false)
        })
    })
})

describe("compression uploaderMachine", () => {
    it("starts idle with the MID preset and accepts CANCEL only while uploading", async () => {
        const { actors, io } = harness<Compression, CompressionParams>()
        const actor = createActor(uploaderMachine.provide({ actors })).start()
        expect(actor.getSnapshot().value).toBe("idle")
        expect(actor.getSnapshot().context.params).toEqual({ preset: "MID" })

        actor.send({ type: "SUBMIT", file, params: { preset: "HIGH" } })
        await settle()
        expect(actor.getSnapshot().can({ type: "CANCEL" })).toBe(true)
        io.upload!({ type: "UPLOAD_DONE" })
        await settle()
        expect(actor.getSnapshot().value).toEqual({ processing: "streaming" })
        expect(actor.getSnapshot().can({ type: "CANCEL" })).toBe(false)
    })

    it("keeps the compression copy for FAILED and EXPIRED", async () => {
        const { actors, io } = harness<Compression, CompressionParams>()
        const actor = createActor(uploaderMachine.provide({ actors })).start()
        actor.send({ type: "SUBMIT", file, params: { preset: "MID" } })
        await settle()
        io.upload!({ type: "UPLOAD_DONE" })
        await settle()
        io.stream!({ type: "STATUS", status: "EXPIRED", progress: null, job: null })
        expect(actor.getSnapshot().context.error).toBe(
            "Essa compressão expirou e o arquivo não está mais disponível. Envie o vídeo de novo.",
        )
    })

    it("reads the SSE envelope's `compression` as the job", async () => {
        const sources: FakeEventSource[] = []
        class FakeEventSource {
            onmessage?: (ev: MessageEvent<string>) => void
            onerror?: () => void
            constructor() {
                sources.push(this)
            }
            close() {}
        }
        vi.stubGlobal("EventSource", FakeEventSource)

        // Every fake actor but the stream: the real one parses the envelope.
        const { actors, io } = harness<Compression, CompressionParams>({ streamJob: uploaderMachine.implementations.actors.streamJob as AnyActorLogic })
        const actor = createActor(uploaderMachine.provide({ actors })).start()
        actor.send({ type: "SUBMIT", file, params: { preset: "MID" } })
        await settle()
        io.upload!({ type: "UPLOAD_DONE" })
        await settle()

        const row = { id: "c1", outputSize: "5" }
        sources[0].onmessage!(
            new MessageEvent("message", {
                data: JSON.stringify({ status: "COMPLETED", progress: null, compression: row }),
            }),
        )
        expect(actor.getSnapshot().value).toBe("completed")
        expect(actor.getSnapshot().context.job).toEqual(row)
    })
})
