import { beforeEach, describe, expect, it, vi } from "vitest"

vi.mock("./session", () => ({ ensureSession: vi.fn().mockResolvedValue({}) }))

import {
    confirmConversionUpload,
    failure,
    requestConversion,
    requestConversionDownload,
    streamConversion,
    uploadToS3,
} from "./api"
import { ensureSession } from "./session"

function mockFetch(response: Response) {
    const fetchMock = vi.fn().mockResolvedValue(response)
    vi.stubGlobal("fetch", fetchMock)
    return fetchMock
}

const json = (body: unknown, status = 200) =>
    new Response(JSON.stringify(body), { status, headers: { "Content-Type": "application/json" } })

describe("failure", () => {
    it("joins class-validator message arrays", async () => {
        const error = await failure(json({ message: ["a", "b"] }, 400), "fallback")
        expect(error.message).toBe("a, b")
    })

    it("falls back when the body is not JSON", async () => {
        const error = await failure(new Response("oops", { status: 500 }), "fallback")
        expect(error.message).toBe("fallback")
    })
})

describe("converter client", () => {
    beforeEach(() => vi.mocked(ensureSession).mockClear())

    it("requestConversion ensures a session and posts the payload", async () => {
        const body = { conversionId: "c1", uploadUrl: "https://s3/put", sourceKey: "uploads/u/c1/a.heic" }
        const fetchMock = mockFetch(json(body, 201))
        const input = { filename: "IMG.HEIC", contentType: "image/heic", targetFormat: "JPG" } as const

        await expect(requestConversion(input)).resolves.toEqual(body)
        expect(ensureSession).toHaveBeenCalledOnce()
        expect(fetchMock).toHaveBeenCalledWith(
            "/api/converter",
            expect.objectContaining({ method: "POST", credentials: "include", body: JSON.stringify(input) }),
        )
    })

    it("requestConversion surfaces the API's validation message", async () => {
        mockFetch(json({ message: "targetFormat not allowed" }, 400))
        await expect(
            requestConversion({ filename: "a.mov", contentType: "video/quicktime", targetFormat: "MOV" }),
        ).rejects.toThrow("targetFormat not allowed")
    })

    it("confirmConversionUpload posts the id and throws on 409", async () => {
        const fetchMock = mockFetch(new Response(null, { status: 200 }))
        await confirmConversionUpload({ conversionId: "c1" })
        expect(fetchMock).toHaveBeenCalledWith(
            "/api/converter/confirm-upload",
            expect.objectContaining({ body: JSON.stringify({ conversionId: "c1" }) }),
        )

        mockFetch(new Response(null, { status: 409 }))
        await expect(confirmConversionUpload({ conversionId: "c1" })).rejects.toThrow(
            "Falha ao enfileirar a conversão.",
        )
    })

    it("requestConversionDownload returns the plain-text URL", async () => {
        mockFetch(new Response("https://s3/get?sig=1", { status: 200 }))
        await expect(requestConversionDownload({ conversionId: "c1" })).resolves.toBe("https://s3/get?sig=1")
    })

    it("streamConversion opens the proxied SSE endpoint with credentials", () => {
        const EventSourceMock = vi.fn()
        vi.stubGlobal("EventSource", EventSourceMock)
        streamConversion({ conversionId: "c1" })
        expect(EventSourceMock).toHaveBeenCalledWith("/api/converter/c1/stream", { withCredentials: true })
    })
})

describe("uploadToS3", () => {
    class FakeXHR {
        static last: FakeXHR
        headers: Record<string, string> = {}
        upload: { onprogress?: (e: ProgressEvent) => void } = {}
        status = 200
        onload?: () => void
        constructor() {
            FakeXHR.last = this
        }
        open() {}
        setRequestHeader(name: string, value: string) {
            this.headers[name] = value
        }
        send() {
            this.onload?.()
        }
        abort() {}
    }

    beforeEach(() => vi.stubGlobal("XMLHttpRequest", FakeXHR))

    it("signs with file.type by default", async () => {
        const file = new File(["x"], "a.mp4", { type: "video/mp4" })
        await uploadToS3({ uploadUrl: "https://s3/put", file, onProgress: () => {} })
        expect(FakeXHR.last.headers["Content-Type"]).toBe("video/mp4")
    })

    it("uses an explicit contentType when the browser gave none (HEIC)", async () => {
        const file = new File(["x"], "IMG.HEIC", { type: "" })
        await uploadToS3({ uploadUrl: "https://s3/put", file, onProgress: () => {}, contentType: "image/heic" })
        expect(FakeXHR.last.headers["Content-Type"]).toBe("image/heic")
    })
})
