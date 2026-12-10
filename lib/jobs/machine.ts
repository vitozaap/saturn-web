import { assertEvent, assign, emit, fromCallback, fromPromise, setup } from "xstate"

import { uploadToS3 } from "@/lib/api"
import type { JobStatus } from "@/lib/types"

/**
 * One upload → job → result run, shared by every tool (compression,
 * conversion). The tool supplies its API calls and copy; the states, the SSE
 * handling, the reconnect window and retry are the same for all of them.
 *
 *   idle ─SUBMIT─► creating → uploading → confirming
 *        → processing{ streaming ⇄ reconnecting } → completed ⇄ downloading
 *        → error (RETRY → creating | RESET → idle)
 *
 * Actors are registered by name (createJob, uploadFile, confirmUpload,
 * streamJob, download), so tests swap them with `.provide({ actors })`.
 */

/** Where a run stopped: before the job was queued (upload) or in the job itself. */
export type FailedStep = "upload" | "processing"

/**
 * Why it stopped: the upload (create/PUT/confirm), the job FAILED or EXPIRED,
 * or the SSE never came back (the job itself may still be fine).
 */
export type Failure = "upload" | "failed" | "expired" | "stream"

export type JobContext<TJob, TParams> = {
    file: File | null
    /** Tool-specific input kept across RETRY (compression: the preset; conversion: the target). */
    params: TParams
    jobId: string | null
    uploadUrl: string | null
    /** Content-Type the upload URL was signed with. */
    contentType: string | null
    uploadedPercent: number
    /** Last status the SSE reported while processing (QUEUED, PROCESSING). Null before the first event. */
    streamStatus: JobStatus | null
    /** Real job %, 0–100, from the SSE `progress`. Null while QUEUED or until the worker reports one. */
    progress: number | null
    /** The full row, from the final COMPLETED event. */
    job: TJob | null
    error: string | null
    failedStep: FailedStep | null
    failure: Failure | null
}

/** The SSE envelope, with the tool's row key (`compression`, `conversion`) normalized to `job`. */
export type JobStreamEvent<TJob> = {
    status: JobStatus
    progress: number | null
    job: TJob | null
}

export type JobEvents<TJob, TParams> =
    | { type: "SUBMIT"; file: File; params: TParams }
    | { type: "CANCEL" }
    | { type: "RETRY" }
    | { type: "RESET" }
    | { type: "DOWNLOAD" }
    | { type: "UPLOAD_PROGRESS"; percent: number }
    | { type: "UPLOAD_DONE" }
    | { type: "UPLOAD_ERROR"; message: string }
    | ({ type: "STATUS" } & JobStreamEvent<TJob>)
    | { type: "STREAM_ERROR" }
    | { type: "RECONNECT" }
    /** After the stream was lost: follow the same job again, without re-uploading. */
    | { type: "RESUME" }

export type JobEmitted = { type: "notify"; message: string } | { type: "download"; url: string }

export type CreatedJob = { jobId: string; uploadUrl: string; contentType: string }

/** The tool's side of the contract: its endpoints and how to read its stream. */
export type JobApi<TJob, TParams> = {
    /** Creates the PENDING_UPLOAD row; returns the presigned URL and the Content-Type it was signed with. */
    create(input: { file: File; params: TParams }): Promise<CreatedJob>
    confirm(jobId: string): Promise<void>
    stream(jobId: string): EventSource
    /** Parses one SSE `data` payload. */
    parseEvent(data: string): JobStreamEvent<TJob>
    /** Presigned download URL (plain text from the API). */
    download(jobId: string): Promise<string>
}

/** UI copy the machine writes into `error` / emits as `notify`. */
export type JobMessages = {
    /** The SSE stayed down for the whole reconnect window. */
    streamLost: string
    /** SSE FAILED. `job.error` is the raw worker message, never shown. */
    failed: string
    /** SSE EXPIRED. */
    expired: string
    /** The download URL request failed. */
    downloadFailed: string
}

export type JobMachineConfig<TJob, TParams> = {
    api: JobApi<TJob, TParams>
    messages: JobMessages
    /** Params of a blank run (`idle`). */
    initialParams: TParams
    /** Whether CANCEL aborts the upload. The API cannot cancel a queued job, so it never applies later. */
    cancelableUpload: boolean
}

/** How long `reconnecting` waits for the SSE before giving up. */
export const RECONNECT_WINDOW_MS = 15_000

export type UploadFileInput = { file: File; uploadUrl: string; contentType: string }

export function createJobMachine<TJob, TParams>(config: JobMachineConfig<TJob, TParams>) {
    const { api, messages } = config

    type Context = JobContext<TJob, TParams>
    type Events = JobEvents<TJob, TParams>

    const initialContext = (): Context => ({
        file: null,
        params: config.initialParams,
        jobId: null,
        uploadUrl: null,
        contentType: null,
        uploadedPercent: 0,
        streamStatus: null,
        progress: null,
        job: null,
        error: null,
        failedStep: null,
        failure: null,
    })

    // A retry keeps the file and its params and wipes the rest.
    const retryContext = ({ file, params }: Context): Context => ({ ...initialContext(), file, params })

    const createJob = fromPromise(async ({ input }: { input: { file: File; params: TParams } }) => api.create(input))

    const confirmUpload = fromPromise(async ({ input }: { input: { jobId: string } }) => api.confirm(input.jobId))

    const download = fromPromise(async ({ input }: { input: { jobId: string } }) => api.download(input.jobId))

    const uploadFile = fromCallback<Events, UploadFileInput>(({ sendBack, input }) => {
        const controller = new AbortController()
        uploadToS3({
            uploadUrl: input.uploadUrl,
            file: input.file,
            contentType: input.contentType,
            signal: controller.signal,
            onProgress: (percent) => sendBack({ type: "UPLOAD_PROGRESS", percent }),
        })
            .then(() => sendBack({ type: "UPLOAD_DONE" }))
            .catch((err: Error) => {
                if (controller.signal.aborted) return
                sendBack({ type: "UPLOAD_ERROR", message: err.message })
            })
        return () => controller.abort()
    })

    // While reconnecting: the browser says the network is back → try now,
    // instead of waiting for EventSource's own retry.
    const watchOnline = fromCallback<Events>(({ sendBack }) => {
        if (typeof window === "undefined") return
        const onOnline = () => sendBack({ type: "RECONNECT" })
        window.addEventListener("online", onOnline)
        return () => window.removeEventListener("online", onOnline)
    })

    const streamJob = fromCallback<Events, { jobId: string }>(({ sendBack, input }) => {
        const stream = api.stream(input.jobId)
        let done = false
        // `data` is always a string on the wire: the { status, progress, <row> } envelope.
        stream.onmessage = (ev: MessageEvent<string>) => {
            const event = api.parseEvent(ev.data)
            if (event.status === "COMPLETED" || event.status === "FAILED") done = true
            sendBack({ type: "STATUS", ...event })
        }
        stream.onerror = () => {
            if (done) return
            sendBack({ type: "STREAM_ERROR" })
        }
        return () => stream.close()
    })

    const machine = setup({
        types: {
            context: {} as Context,
            events: {} as Events,
            emitted: {} as JobEmitted,
        },
        actors: { createJob, uploadFile, confirmUpload, streamJob, download, watchOnline },
        actions: {
            // Entry of `idle`: wipes every field.
            resetAll: assign(() => initialContext()),
            // Entry of `creating`, covering arrival from both `idle` and `error`.
            clearRun: assign(({ context }) => retryContext(context)),
            // Entry of `uploading`, so a retry never starts at the previous run's percentage.
            resetProgress: assign({ uploadedPercent: 0 }),
            // Every non-final event: QUEUED, or PROCESSING with or without a %.
            storeStreamProgress: assign(({ event }) => {
                assertEvent(event, "STATUS")
                return { streamStatus: event.status, progress: event.progress }
            }),
            // The final COMPLETED event carries the full row.
            storeResult: assign(({ event }) => {
                assertEvent(event, "STATUS")
                return { streamStatus: event.status, progress: null, job: event.job }
            }),
            storeStreamError: assign({
                error: messages.streamLost,
                failedStep: "processing" as const,
                failure: "stream" as const,
            }),
            // The FAILED row is kept: its `error` is the worker's reason, which a
            // tool may map to its own copy (the converter's "Esse vídeo não tem som").
            storeStatusError: assign(({ event }) => {
                assertEvent(event, "STATUS")
                const expired = event.status === "EXPIRED"
                return {
                    streamStatus: event.status,
                    failedStep: "processing" as const,
                    failure: expired ? ("expired" as const) : ("failed" as const),
                    error: expired ? messages.expired : messages.failed,
                    job: event.job,
                }
            }),
            clearFailure: assign({ error: null, failedStep: null, failure: null }),
        },
        delays: {
            reconnectWindow: RECONNECT_WINDOW_MS,
        },
        guards: {
            // Offline, the screen promises to update by itself: never give up.
            // Online and still failing means the server side is the problem.
            canResume: ({ context }) => context.failure === "stream" && context.jobId !== null,
            isOnline: () => typeof navigator === "undefined" || navigator.onLine !== false,
            isCompleted: ({ event }) => event.type === "STATUS" && event.status === "COMPLETED",
            isFailed: ({ event }) => event.type === "STATUS" && (event.status === "FAILED" || event.status === "EXPIRED"),
        },
    })

    return machine.createMachine({
        id: "job",
        context: initialContext,
        initial: "idle",
        states: {
            idle: {
                entry: "resetAll",
                on: {
                    SUBMIT: {
                        target: "creating",
                        actions: assign({
                            file: ({ event }) => event.file,
                            params: ({ event }) => event.params,
                        }),
                    },
                },
            },
            creating: {
                entry: "clearRun",
                invoke: {
                    src: "createJob",
                    input: ({ context }) => ({ file: context.file!, params: context.params }),
                    onDone: {
                        target: "uploading",
                        actions: assign({
                            jobId: ({ event }) => event.output.jobId,
                            uploadUrl: ({ event }) => event.output.uploadUrl,
                            contentType: ({ event }) => event.output.contentType,
                        }),
                    },
                    onError: {
                        target: "error",
                        actions: assign({
                            error: ({ event }) => (event.error as Error).message,
                            failedStep: "upload",
                            failure: "upload",
                        }),
                    },
                },
            },
            uploading: {
                entry: "resetProgress",
                invoke: {
                    src: "uploadFile",
                    input: ({ context }) => ({
                        file: context.file!,
                        uploadUrl: context.uploadUrl!,
                        contentType: context.contentType!,
                    }),
                },
                on: {
                    ...(config.cancelableUpload ? { CANCEL: "idle" } : {}),
                    UPLOAD_ERROR: {
                        target: "error",
                        actions: assign({
                            error: ({ event }) => event.message,
                            failedStep: "upload",
                            failure: "upload",
                        }),
                    },
                    UPLOAD_PROGRESS: {
                        actions: assign({ uploadedPercent: ({ event }) => event.percent }),
                    },
                    UPLOAD_DONE: "confirming",
                },
            },
            confirming: {
                invoke: {
                    src: "confirmUpload",
                    input: ({ context }) => ({ jobId: context.jobId! }),
                    onDone: { target: "processing" },
                    onError: {
                        target: "error",
                        actions: assign({
                            error: ({ event }) => (event.error as Error).message,
                            failedStep: "upload",
                            failure: "upload",
                        }),
                    },
                },
            },
            processing: {
                invoke: {
                    src: "streamJob",
                    input: ({ context }) => ({ jobId: context.jobId! }),
                },
                initial: "streaming",
                states: {
                    streaming: {
                        on: { STREAM_ERROR: "reconnecting" },
                    },
                    reconnecting: {
                        invoke: { src: "watchOnline" },
                        on: {
                            // Internal on purpose: EventSource fires onerror on every failed
                            // retry. With a target, each one would re-enter and restart the timer.
                            STREAM_ERROR: {},
                            // "Tentar agora": re-entering the parent restarts the invoked
                            // actor, so the stale EventSource closes and a fresh one opens.
                            // The give-up timer restarts with it.
                            RECONNECT: { target: "#job.processing", reenter: true },
                        },
                        after: {
                            // Offline when the window ends: stay. The `online` event
                            // (watchOnline) or "Tentar agora" re-enters `processing`, and
                            // a new failure starts a new window.
                            reconnectWindow: { guard: "isOnline", target: "#job.error", actions: "storeStreamError" },
                        },
                    },
                },
                on: {
                    STATUS: [
                        { guard: "isCompleted", target: "completed", actions: "storeResult" },
                        { guard: "isFailed", target: "error", actions: "storeStatusError" },
                        // QUEUED or PROCESSING (with or without a %): stay, and any event also
                        // proves the connection is back, so leave `reconnecting`.
                        { target: ".streaming", actions: "storeStreamProgress" },
                    ],
                },
            },
            downloading: {
                invoke: {
                    src: "download",
                    input: ({ context }) => ({ jobId: context.jobId! }),
                    onDone: {
                        target: "completed",
                        // The URL goes straight to the component instead of into context:
                        // it expires, and nothing on screen reads it.
                        actions: emit(({ event }) => ({ type: "download" as const, url: event.output })),
                    },
                    onError: {
                        target: "completed",
                        actions: emit({ type: "notify", message: messages.downloadFailed }),
                    },
                },
            },
            completed: {
                on: {
                    RESET: "idle",
                    DOWNLOAD: "downloading",
                },
            },
            error: {
                on: {
                    RESET: "idle",
                    RETRY: "creating",
                    RESUME: { guard: "canResume", target: "processing", actions: "clearFailure" },
                },
            },
        },
    })
}

export type JobMachine<TJob, TParams> = ReturnType<typeof createJobMachine<TJob, TParams>>
