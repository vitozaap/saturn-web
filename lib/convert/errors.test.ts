import { describe, expect, it } from "vitest"

import { describeFailure } from "./errors"

describe("describeFailure", () => {
    it("a silent video sent to an audio format offers another format", () => {
        const copy = describeFailure("failed", "O vídeo não tem áudio.", null)
        expect(copy).toMatchObject({ alertTitle: "Esse vídeo não tem som", primary: { action: "choose-format" } })
        expect(copy.alertDescription).toBe("Escolha um formato de vídeo ou GIF.")
    })

    it("an unreadable file offers another file, not a pointless retry", () => {
        expect(describeFailure("failed", "O arquivo não é uma mídia válida.", null)).toMatchObject({
            alertTitle: "O arquivo não pôde ser lido",
            primary: { action: "choose-file" },
            offerAnotherFile: false,
        })
    })

    it("any other worker failure retries", () => {
        expect(describeFailure("failed", "Falha ao converter o arquivo.", null).primary.action).toBe("retry")
        expect(describeFailure("failed", null, null).primary.action).toBe("retry")
    })

    it("a lost stream resumes the same job", () => {
        expect(describeFailure("stream", null, null)).toMatchObject({
            title: "Perdemos o acompanhamento.",
            primary: { action: "resume", label: "Tentar agora" },
        })
    })

    it("expired converts again; upload failures name the upload step and keep its message", () => {
        expect(describeFailure("expired", null, null).primary.label).toBe("Converter de novo")
        expect(describeFailure("upload", null, "Falha de rede durante o envio do arquivo.")).toMatchObject({
            step: "upload",
            title: "Não deu pra enviar.",
            alertDescription: "Falha de rede durante o envio do arquivo.",
        })
    })
})
