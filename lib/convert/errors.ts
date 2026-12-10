import type { Failure } from "@/lib/jobs/machine"

/** What the "Falhou" screen offers first. */
export type ErrorAction = "retry" | "resume" | "choose-format" | "choose-file"

export type ErrorCopy = {
    /** After "Falhou · ": "envio", or the pair. */
    step: "upload" | "pair"
    title: string
    lead: string
    alertTitle: string
    alertDescription: string
    primary: { action: ErrorAction; label: string }
    /** "Escolher outro arquivo" next to the primary action, unless it is the primary. */
    offerAnotherFile: boolean
}

// The worker's own reasons (worker/src/jobs: NO_AUDIO, INVALID_MEDIA); any
// other failure gets its generic message. Matched exactly: they are constants.
const NO_AUDIO = "O vídeo não tem áudio."
const INVALID_MEDIA = "O arquivo não é uma mídia válida."

const FAILED_LEAD = "O envio funcionou, mas a conversão parou no caminho. Veja o motivo e tente de novo."

/** Plan §7: the copy and the first action for each way a conversion can stop. */
export function describeFailure(failure: Failure | null, workerError: string | null, uploadError: string | null): ErrorCopy {
    switch (failure) {
        case "stream":
            return {
                step: "pair",
                title: "Perdemos o acompanhamento.",
                lead: "A conversão pode ter terminado no servidor. Tente acompanhar de novo.",
                alertTitle: "A conexão com o servidor não voltou",
                alertDescription: "O arquivo já foi enviado. Não precisa enviar de novo.",
                primary: { action: "resume", label: "Tentar agora" },
                offerAnotherFile: true,
            }
        case "expired":
            return {
                step: "pair",
                title: "Esse arquivo expirou.",
                lead: "Os arquivos ficam disponíveis por 24h. Converta de novo.",
                alertTitle: "Esse arquivo expirou",
                alertDescription: "Os arquivos ficam disponíveis por 24h. Converta de novo.",
                primary: { action: "retry", label: "Converter de novo" },
                offerAnotherFile: true,
            }
        case "failed":
            if (workerError === NO_AUDIO) {
                return {
                    step: "pair",
                    title: "Não deu pra converter.",
                    lead: FAILED_LEAD,
                    alertTitle: "Esse vídeo não tem som",
                    alertDescription: "Escolha um formato de vídeo ou GIF.",
                    primary: { action: "choose-format", label: "Escolher outro formato" },
                    offerAnotherFile: true,
                }
            }
            if (workerError === INVALID_MEDIA) {
                return {
                    step: "pair",
                    title: "Não deu pra converter.",
                    lead: FAILED_LEAD,
                    alertTitle: "O arquivo não pôde ser lido",
                    alertDescription: "Ele pode estar corrompido ou incompleto. Exporte de novo e envie outra vez.",
                    primary: { action: "choose-file", label: "Escolher outro arquivo" },
                    offerAnotherFile: false,
                }
            }
            return {
                step: "pair",
                title: "Não deu pra converter.",
                lead: FAILED_LEAD,
                alertTitle: "A conversão não terminou",
                alertDescription: "Algo deu errado no servidor. Tente de novo em instantes.",
                primary: { action: "retry", label: "Tentar de novo" },
                offerAnotherFile: true,
            }
        default:
            return {
                step: "upload",
                title: "Não deu pra enviar.",
                lead: "A conexão caiu no meio do envio. Tente de novo.",
                alertTitle: "O envio foi interrompido",
                alertDescription: uploadError ?? "Confira a conexão e tente de novo.",
                primary: { action: "retry", label: "Tentar de novo" },
                offerAnotherFile: true,
            }
    }
}
