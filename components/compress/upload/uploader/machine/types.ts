import { Compression, CompressionStatus, CompressionStreamEvent, Preset } from "@/lib/types"

/** Where a run stopped: creating/uploading/confirming, or the compression itself. */
export type FailedStep = "upload" | "compression"

export type Context = {
    file: File | null
    preset: Preset
    compressionId: string | null
    uploadUrl: string | null
    uploadedPercent: number
    /** Last status the SSE reported while compressing (QUEUED, PROCESSING). Null before the first event. */
    streamStatus: CompressionStatus | null
    /** Real compression %, 0–100, from the SSE `progress`. Null while QUEUED or until the worker reports. */
    compressedPercent: number | null
    /** The full row, from the final COMPLETED event. */
    compression: Compression | null
    error: string | null
    failedStep: FailedStep | null
}

export type Events =
    | { type: "SUBMIT"; file: File; preset: Preset }
    | { type: "CANCEL" }
    | { type: "RETRY" }
    | { type: "RESET" }
    | { type: "DOWNLOAD" }
    | { type: "UPLOAD_PROGRESS"; percent: number }
    | { type: "UPLOAD_DONE" }
    | { type: "UPLOAD_ERROR"; message: string }
    | ({ type: "STATUS" } & CompressionStreamEvent)
    | { type: "STREAM_ERROR" }
    | { type: "RECONNECT" }

export type Emitted =
    | { type: "notify"; message: string }
    | { type: "download"; url: string }