export type CompressionStatus =
    | "PENDING_UPLOAD"
    | "QUEUED"
    | "PROCESSING"
    | "COMPLETED"
    | "FAILED"
    | "EXPIRED"

/** The API's shared JobStatus enum (compressions and conversions). */
export type JobStatus = CompressionStatus

export type Preset = "HIGH" | "MID" | "LOW"

// Mirrors the API's CompressionResponseDto. BigInt sizes arrive serialized as
// strings; dates arrive as ISO strings over JSON.
export interface Compression {
    id: string
    filename: string
    status: CompressionStatus
    contentType: string
    sourceSize: string | null
    outputSize: string | null
    ratio: number | null
    error: string | null
    createdAt: string
    updatedAt: string
    completedAt: string | null
}

/**
 * One event of the SSE stream GET /compressor/:id/stream (the API's
 * CompressionStreamEventDto). The first event is the current state, so it can
 * be QUEUED; then one per status or progress change, and the stream closes
 * after COMPLETED or FAILED.
 */
export interface CompressionStreamEvent {
    status: CompressionStatus
    /** Integer 0–100 while PROCESSING; null until the worker reports one, always null in other statuses. */
    progress: number | null
    /** The full compression, only on the final event (COMPLETED/FAILED). Null otherwise. */
    compression: Compression | null
}

export interface RequestCompressionInput {
    filename: string
    contentType: string
    preset?: Preset
}

export interface ConfirmUploadInput {
    compressionId: string
}

export interface UploadS3Input {
    uploadUrl: string,
    file: File,
    onProgress: (percent: number) => void,
    signal?: AbortSignal,
    /**
     * Content-Type the URL was signed with. Defaults to `file.type`; the
     * converter passes the MIME it derived from the extension, because
     * browsers send an empty or generic one for HEIC/MKV.
     */
    contentType?: string,
}

export interface StreamCompressionInput {
    compressionId: string
}

export interface RequestDownloadInput {
    compressionId: string
}

export interface RequestCompressionResponse {
    compressionId: string
    uploadUrl: string
    sourceKey: string
}

// ── Converter ────────────────────────────────────────────────────────────────

/** Formats the converter reads or writes (the API's MediaFormat enum). */
export type MediaFormat =
    | "MP4"
    | "MOV"
    | "WEBM"
    | "MKV"
    | "AVI"
    | "GIF"
    | "JPG"
    | "PNG"
    | "WEBP"
    | "HEIC"
    | "AVIF"
    | "MP3"
    | "M4A"
    | "WAV"

/** Audio is output only (extracted from a video), never a source. */
export type MediaKind = "VIDEO" | "IMAGE" | "AUDIO"

/**
 * One accepted source format from GET /converter/formats (the API's
 * ConversionFormatDto). The source format never lists itself as a target.
 */
export interface ConversionFormat {
    format: MediaFormat
    kind: Exclude<MediaKind, "AUDIO">
    /** Lowercase extensions, no dot, aliases included ("jpeg", "heif"). */
    extensions: string[]
    targets: MediaFormat[]
}

// Mirrors the API's ConversionResponseDto. Sizes are BigInt serialized as
// strings; dates are ISO strings. No ratio: derive outputSize / sourceSize.
export interface Conversion {
    id: string
    filename: string
    /** Name the output is downloaded as ("IMG_4821.HEIC" → "IMG_4821.jpg"). */
    outputFilename: string
    status: JobStatus
    contentType: string
    sourceFormat: MediaFormat
    targetFormat: MediaFormat
    sourceSize: string | null
    outputSize: string | null
    error: string | null
    createdAt: string
    updatedAt: string
    completedAt: string | null
}

/** One event of SSE GET /converter/:id/stream. Same shape as the compressor's. */
export interface ConversionStreamEvent {
    status: JobStatus
    /** Integer 0–100 while PROCESSING; null until the worker reports one (always null for images). */
    progress: number | null
    /** The full conversion, only on the final event (COMPLETED/FAILED). */
    conversion: Conversion | null
}

export interface RequestConversionInput {
    filename: string
    /** Must be video/* or image/* and match the extension's format. */
    contentType: string
    targetFormat: MediaFormat
}

export interface RequestConversionResponse {
    conversionId: string
    uploadUrl: string
    sourceKey: string
}

export interface ConversionIdInput {
    conversionId: string
}

// ── History (GET /history) ───────────────────────────────────────────────────

export type HistoryKind = "COMPRESSION" | "CONVERSION"

/**
 * One row of the unified history (the API's HistoryItemDto). Shared fields are
 * always set; preset/ratio are COMPRESSION only, sourceFormat/targetFormat are
 * CONVERSION only, and null for the other kind.
 */
export interface HistoryItem {
    kind: HistoryKind
    id: string
    filename: string
    /** Same as filename for a compression. */
    outputFilename: string
    status: JobStatus
    contentType: string
    sourceSize: string | null
    outputSize: string | null
    error: string | null
    createdAt: string
    updatedAt: string
    completedAt: string | null
    preset: Preset | null
    ratio: number | null
    sourceFormat: MediaFormat | null
    targetFormat: MediaFormat | null
}

export interface HistoryPage {
    /** Newest first. */
    items: HistoryItem[]
    /** Pass as ?cursor= for the next page; null on the last page. */
    nextCursor: string | null
}
