import { describe, expect, it, vi } from "vitest"

import { FORMATS_FIXTURE as matrix } from "@/lib/convert/fixtures/formats"
import { detectFile, extensionOf, formatFromFilename, MAX_UPLOAD_SIZE } from "./media"

// Real headers, so the actual file-type sniffing runs.
const PNG = [0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a, 0, 0, 0, 0x0d, 0x49, 0x48, 0x44, 0x52, 0, 0, 0, 1, 0, 0, 0, 1, 8, 6, 0, 0, 0]
const JPEG = [0xff, 0xd8, 0xff, 0xe0, 0, 0x10, 0x4a, 0x46, 0x49, 0x46, 0, 1]
const MP4 = [0, 0, 0, 0x18, 0x66, 0x74, 0x79, 0x70, 0x69, 0x73, 0x6f, 0x6d, 0, 0, 2, 0, 0x69, 0x73, 0x6f, 0x6d, 0x69, 0x73, 0x6f, 0x32]
const MP3 = [0x49, 0x44, 0x33, 4, 0, 0, 0, 0, 0, 0, 0xff, 0xfb, 0x90, 0x64]

const make = (bytes: number[], name: string, type = "") =>
    new File([new Uint8Array([...bytes, ...new Array(64).fill(0)])], name, { type })

describe("extensions", () => {
    it("reads the extension case-insensitively and resolves aliases from the matrix", () => {
        expect(extensionOf("IMG_4821.HEIC")).toBe("heic")
        expect(extensionOf("noext")).toBeNull()
        expect(extensionOf(".hidden")).toBeNull()
        expect(formatFromFilename(matrix, "foto.JPEG")?.format).toBe("JPG")
        expect(formatFromFilename(matrix, "IMG.heif")?.format).toBe("HEIC")
        expect(formatFromFilename(matrix, "song.mp3")).toBeNull()
    })
})

describe("detectFile", () => {
    it("accepts a real PNG and derives the Content-Type from the format", async () => {
        const result = await detectFile([make(PNG, "logo.png", "image/png")], matrix)
        expect(result).toMatchObject({ ok: true, detected: { format: "PNG", kind: "IMAGE", contentType: "image/png" } })
    })

    it("accepts a JPEG named .jpeg with an empty browser MIME", async () => {
        const result = await detectFile([make(JPEG, "foto.jpeg")], matrix)
        expect(result).toMatchObject({ ok: true, detected: { format: "JPG", contentType: "image/jpeg" } })
    })

    it("accepts an MP4 container named .mov (the extension decides, family matches)", async () => {
        const result = await detectFile([make(MP4, "clip.MOV", "video/quicktime")], matrix)
        expect(result).toMatchObject({ ok: true, detected: { format: "MOV", kind: "VIDEO", contentType: "video/quicktime" } })
    })

    it("signs HEIC as image/heic even when the browser gives no MIME", async () => {
        const sniff = vi.fn().mockResolvedValue({ ext: "heic", mime: "image/heic" })
        const result = await detectFile([make([], "IMG_4821.HEIC")], matrix, sniff)
        expect(result).toMatchObject({ ok: true, detected: { format: "HEIC", contentType: "image/heic" } })
    })

    it("refuses more than one file", async () => {
        const files = [make(PNG, "a.png"), make(PNG, "b.png"), make(PNG, "c.png")]
        expect(await detectFile(files, matrix)).toEqual({ ok: false, problem: { kind: "multiple", count: 3 } })
    })

    it("refuses files over 500 MB before reading them", async () => {
        const file = make(PNG, "huge.png")
        Object.defineProperty(file, "size", { value: MAX_UPLOAD_SIZE + 1 })
        const sniff = vi.fn()
        expect(await detectFile([file], matrix, sniff)).toMatchObject({ ok: false, problem: { kind: "too_large" } })
        expect(sniff).not.toHaveBeenCalled()
    })

    it("refuses audio as a source (D-3)", async () => {
        expect(await detectFile([make(MP3, "song.mp3", "audio/mpeg")], matrix)).toMatchObject({
            ok: false,
            problem: { kind: "unsupported" },
        })
    })

    it("refuses an unknown extension", async () => {
        expect(await detectFile([make(PNG, "doc.pdf")], matrix)).toMatchObject({ ok: false, problem: { kind: "unsupported" } })
    })

    it("refuses a declared MIME from another family", async () => {
        expect(await detectFile([make(MP4, "clip.mp4", "image/png")], matrix)).toMatchObject({
            ok: false,
            problem: { kind: "unsupported" },
        })
    })

    it("refuses a renamed file whose bytes are of another family", async () => {
        expect(await detectFile([make(PNG, "clip.mp4")], matrix)).toMatchObject({ ok: false, problem: { kind: "unsupported" } })
    })

    it("calls an unrecognizable or empty file unreadable", async () => {
        expect(await detectFile([make([1, 2, 3, 4], "clip.mp4")], matrix)).toMatchObject({
            ok: false,
            problem: { kind: "unreadable" },
        })
        expect(await detectFile([new File([], "empty.png")], matrix)).toMatchObject({
            ok: false,
            problem: { kind: "unreadable" },
        })
    })
})
