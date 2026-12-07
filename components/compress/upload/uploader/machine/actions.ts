import { assertEvent } from "xstate";
import { machine } from "./setup";
import { Context } from "./types";

// Single source of truth for a blank context. Used both as the machine's initial
// context and by `resetAll`, so the two can never drift apart.
export const createInitialContext = (): Context => ({
    file: null,
    preset: "MID",
    compressionId: null,
    uploadUrl: null,
    uploadedPercent: 0,
    streamStatus: null,
    compressedPercent: null,
    compression: null,
    error: null,
    failedStep: null,
})

export const createRetryContext = ({ file, preset }: Context): Context => ({
    ...createInitialContext(),
    file,
    preset,
})


// Wipes every field. Entry of `idle`.
export const resetAll = machine.assign(createInitialContext)

// Entry of `uploading`, so a retry never starts at the previous run's percentage.
export const resetProgress = machine.assign({ uploadedPercent: 0 })

// Entry of `creating`, covering arrival from both `idle` and `error`.
export const clearRun = machine.assign(({ context }) => createRetryContext(context))


// Every non-final event: QUEUED, or PROCESSING with or without a %.
export const storeStreamProgress = machine.assign(({ event }) => {
    assertEvent(event, "STATUS")
    return { streamStatus: event.status, compressedPercent: event.progress }
})

// The final COMPLETED event carries the full row (sizes, ratio).
export const storeResult = machine.assign(({ event }) => {
    assertEvent(event, "STATUS")
    return { streamStatus: event.status, compressedPercent: null, compression: event.compression }
})

export const storeStreamError = machine.assign({
    error: "Perdemos a conexão com o servidor e ela não voltou. Tente de novo.",
    failedStep: "compression",
})

export const storeStatusError = machine.assign(({ event }) => {
    assertEvent(event, "STATUS")
    return {
        streamStatus: event.status,
        failedStep: "compression" as const,
        // `compression.error` is the raw worker message (ffmpeg/S3), not UI copy.
        error:
            event.status === "EXPIRED"
                ? "Essa compressão expirou e o arquivo não está mais disponível. Envie o vídeo de novo."
                : "O servidor não conseguiu comprimir este vídeo. Ele pode estar corrompido ou incompleto: exporte de novo, em MP4, e envie outra vez.",
    }
})