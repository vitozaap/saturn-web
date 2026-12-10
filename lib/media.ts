import { fileTypeFromBuffer } from "file-type"

import { FORMAT_KIND } from "@/lib/convert/formats"
import type { ConversionFormat, MediaFormat } from "@/lib/types"

/** Upload limit for every user, with or without an account (D-4). Client-side only for now. */
export const MAX_UPLOAD_SIZE = 524_288_000 // 500 MB
export const MAX_UPLOAD_SIZE_LABEL = "500 MB"

/**
 * The Content-Type sent to POST /converter and on the S3 PUT. Derived from the
 * format, never from `file.type`: browsers send an empty or generic MIME for
 * HEIC/MKV, and the signed URL must see the exact same value as the PUT.
 * Must match the API's family check (GIF and images → image/*, video → video/*).
 */
export const FORMAT_CONTENT_TYPE: Record<MediaFormat, string> = {
    MP4: "video/mp4",
    MOV: "video/quicktime",
    WEBM: "video/webm",
    MKV: "video/x-matroska",
    AVI: "video/x-msvideo",
    GIF: "image/gif",
    JPG: "image/jpeg",
    PNG: "image/png",
    WEBP: "image/webp",
    HEIC: "image/heic",
    AVIF: "image/avif",
    MP3: "audio/mpeg",
    M4A: "audio/mp4",
    WAV: "audio/wav",
}

export type SourceKind = "VIDEO" | "IMAGE"

/** A file the converter accepted, before the user picks a destination. */
export type DetectedFile = {
    file: File
    format: MediaFormat
    kind: SourceKind
    contentType: string
}

export type FileProblem =
    | { kind: "multiple"; count: number }
    | { kind: "too_large"; file: File }
    | { kind: "unsupported"; file: File }
    | { kind: "unreadable"; file: File }

export type DetectResult = { ok: true; detected: DetectedFile } | { ok: false; problem: FileProblem }

/** "IMG_4821.HEIC" → "heic"; null without an extension. */
export function extensionOf(filename: string): string | null {
    const dot = filename.lastIndexOf(".")
    if (dot <= 0 || dot === filename.length - 1) return null
    return filename.slice(dot + 1).toLowerCase()
}

/** The API's rule: the extension decides the source format (aliases jpeg → JPG, heif → HEIC come from the matrix). */
export function formatFromFilename(matrix: ConversionFormat[], filename: string): ConversionFormat | null {
    const ext = extensionOf(filename)
    if (!ext) return null
    return matrix.find((entry) => entry.extensions.includes(ext)) ?? null
}

/** "image/" for GIF and images, "video/" for video — the API's mimeMatchesFormat. */
function mimeFamily(format: MediaFormat): "image/" | "video/" {
    return format === "GIF" || FORMAT_KIND[format] === "IMAGE" ? "image/" : "video/"
}

/** Reads only the file's header: enough for file-type, cheap on a 500 MB video. */
const SNIFF_BYTES = 4_100

export type Sniffer = (file: File) => Promise<{ ext: string; mime: string } | undefined>

export const sniffFileType: Sniffer = async (file) => {
    const head = await file.slice(0, SNIFF_BYTES).arrayBuffer()
    return fileTypeFromBuffer(new Uint8Array(head))
}

/**
 * Decides whether the converter takes a dropped/picked file, in the order the
 * user would want to hear about it: count, size, extension, the browser's
 * declared MIME, then the magic bytes (which catch a renamed file). Audio is
 * never a source (D-3). Returns the format and the Content-Type to sign with.
 */
export async function detectFile(
    files: readonly File[],
    matrix: ConversionFormat[],
    sniff: Sniffer = sniffFileType,
): Promise<DetectResult> {
    if (files.length !== 1) return { ok: false, problem: { kind: "multiple", count: files.length } }
    const [file] = files

    if (file.size > MAX_UPLOAD_SIZE) return { ok: false, problem: { kind: "too_large", file } }
    if (file.size === 0) return { ok: false, problem: { kind: "unreadable", file } }

    const source = formatFromFilename(matrix, file.name)
    if (!source) return { ok: false, problem: { kind: "unsupported", file } }

    const family = mimeFamily(source.format)
    // An empty or generic type says nothing; only a contradicting one refuses.
    const declared = file.type.toLowerCase()
    if (/^(video|image|audio)\//.test(declared) && !declared.startsWith(family)) {
        return { ok: false, problem: { kind: "unsupported", file } }
    }

    let sniffed: Awaited<ReturnType<Sniffer>>
    try {
        sniffed = await sniff(file)
    } catch {
        return { ok: false, problem: { kind: "unreadable", file } }
    }
    if (!sniffed) return { ok: false, problem: { kind: "unreadable", file } }
    if (!sniffed.mime.startsWith(family)) return { ok: false, problem: { kind: "unsupported", file } }

    return {
        ok: true,
        detected: {
            file,
            format: source.format,
            kind: source.kind,
            contentType: FORMAT_CONTENT_TYPE[source.format],
        },
    }
}

/** What the browser could read from the source. Every field is optional: a failed probe shows "—". */
export type MediaProbe = {
    durationSeconds?: number
    width?: number
    height?: number
}

const PROBE_TIMEOUT_MS = 5_000

/**
 * Duration and dimensions from the browser's own decoders, best effort: MKV/AVI
 * fail outside Chrome and HEIC outside Safari, and that is fine. Never throws.
 * Image dimensions come from <img> load, which does not decode the pixels.
 */
export async function probeMedia(file: File, kind: SourceKind): Promise<MediaProbe> {
    if (typeof document === "undefined") return {}
    const url = URL.createObjectURL(file)
    try {
        return await withTimeout(kind === "VIDEO" ? probeVideo(url) : probeImage(url), PROBE_TIMEOUT_MS)
    } catch {
        return {}
    } finally {
        URL.revokeObjectURL(url)
    }
}

function probeVideo(url: string): Promise<MediaProbe> {
    return new Promise((resolve, reject) => {
        const video = document.createElement("video")
        video.preload = "metadata"
        video.muted = true
        const done = () => {
            video.removeAttribute("src")
            video.load()
        }
        video.onloadedmetadata = () => {
            const probe: MediaProbe = {
                durationSeconds: Number.isFinite(video.duration) ? video.duration : undefined,
                width: video.videoWidth || undefined,
                height: video.videoHeight || undefined,
            }
            done()
            resolve(probe)
        }
        video.onerror = () => {
            done()
            reject(new Error("video metadata failed"))
        }
        video.src = url
    })
}

function probeImage(url: string): Promise<MediaProbe> {
    return new Promise((resolve, reject) => {
        const image = new Image()
        image.onload = () => resolve({ width: image.naturalWidth || undefined, height: image.naturalHeight || undefined })
        image.onerror = () => reject(new Error("image failed"))
        image.src = url
    })
}

function withTimeout<T>(promise: Promise<T>, ms: number) {
    return new Promise<T>((resolve, reject) => {
        const timer = setTimeout(() => reject(new Error("probe timed out")), ms)
        promise.then(resolve, reject).finally(() => clearTimeout(timer))
    })
}
