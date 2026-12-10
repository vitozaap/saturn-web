import { formatBytes, truncateFilename } from "@/lib/format"
import { extensionOf, MAX_UPLOAD_SIZE_LABEL, type FileProblem } from "@/lib/media"
import type { ConversionFormat } from "@/lib/types"

export type ProblemCopy = {
    title: string
    description: string
    /** Phones pick files instead of dropping them (C03 mobile). */
    phone?: { title: string; description: string }
}

/** "vídeo (MP4, MOV, …) e imagem (JPG, …)", from the matrix — never a hard-coded list. */
function acceptedList(matrix: ConversionFormat[]): string {
    const of = (kind: ConversionFormat["kind"]) =>
        matrix
            .filter((entry) => entry.kind === kind)
            .map((entry) => entry.format)
            .join(", ")
    return `vídeo (${of("VIDEO")}) e imagem (${of("IMAGE")})`
}

/** The card Alert for a refused file on C01 (plan §7). No "Entrar na conta": signing in does not raise the limit (D-4). */
export function describeProblem(problem: FileProblem, matrix: ConversionFormat[]): ProblemCopy {
    switch (problem.kind) {
        case "multiple":
            return {
                title: `Você soltou ${problem.count} arquivos`,
                description: "O conversor aceita um por vez. Solte só um aqui embaixo.",
                phone: {
                    title: `Você escolheu ${problem.count} arquivos`,
                    description: "Escolha só um. Os outros podem vir depois.",
                },
            }
        case "too_large":
            return {
                title: "Esse arquivo passou do limite",
                description: `${truncateFilename(problem.file.name)} tem ${formatBytes(problem.file.size)}. Dá pra enviar arquivos de até ${MAX_UPLOAD_SIZE_LABEL}.`,
            }
        case "unsupported": {
            const ext = extensionOf(problem.file.name)
            const what = ext ? `é um arquivo ${ext.toUpperCase()}` : "não tem extensão"
            return {
                title: "Esse formato a gente ainda não converte",
                description: `${truncateFilename(problem.file.name)} ${what}. Dá pra converter ${acceptedList(matrix)}.`,
            }
        }
        case "unreadable":
            return {
                title: "Não deu pra ler esse arquivo",
                description: "Ele pode estar corrompido ou incompleto. Exporte de novo e envie outra vez.",
            }
    }
}
