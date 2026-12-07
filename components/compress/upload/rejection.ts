import { ErrorCode, type FileRejection } from "react-dropzone"
import { formatBytes, truncateFilename } from "@/lib/format"
import { MAX_SIZE_LABEL } from "./validation"

export type FileProblem = { title: string; description: string }

/**
 * react-dropzone rejects a file before it ever reaches the form, so zod never
 * runs on it — the field just stays null and the schema reports a missing
 * value. These messages describe the actual reason instead.
 */
function describeError(code: string, file: File): FileProblem {
    const name = truncateFilename(file.name)
    switch (code) {
        case ErrorCode.FileTooLarge:
            return {
                title: "Esse vídeo passou do limite",
                description: `${name} tem ${formatBytes(file.size)}. Dá pra enviar vídeos de até ${MAX_SIZE_LABEL}.`,
            }
        case ErrorCode.FileInvalidType:
            return { title: "Esse arquivo não é um vídeo", description: `${name} não é um vídeo. Envie MP4, MOV, WEBM, MKV ou AVI.` }
        case ErrorCode.TooManyFiles:
            return { title: "Um vídeo por vez", description: "Escolha só um arquivo e envie de novo." }
        case ErrorCode.FileTooSmall:
            return { title: "O arquivo está vazio", description: `${name} está vazio ou corrompido. Exporte o vídeo de novo e envie outra vez.` }
        default:
            return { title: "Não deu pra usar esse arquivo", description: `Não foi possível usar ${name}. Tente outro vídeo.` }
    }
}

/**
 * A single message for the whole drop. Multiple files dropped at once share one
 * message — listing every rejection turns a mistake into a wall of text.
 */
export function describeRejections(rejections: readonly FileRejection[]): FileProblem | null {
    if (rejections.length === 0) return null
    if (rejections.length > 1) return { title: "Um vídeo por vez", description: `${rejections.length} arquivos foram recusados. Escolha só um.` }

    const [{ file, errors }] = rejections
    // Order is dropzone's (type, size); the first error is the most specific.
    const [first] = errors
    return describeError(first?.code ?? "", file)
}
