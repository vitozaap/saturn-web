import { describe, expect, it } from "vitest"

import { FORMATS_FIXTURE as matrix } from "./fixtures/formats"
import { describeProblem } from "./problems"

const file = (name: string, size = 10) => {
    const f = new File(["x"], name)
    Object.defineProperty(f, "size", { value: size })
    return f
}

describe("describeProblem", () => {
    it("too large names the file, its size and the limit", () => {
        const copy = describeProblem({ kind: "too_large", file: file("ferias.mov", 1_932_735_283) }, matrix)
        expect(copy.title).toBe("Esse arquivo passou do limite")
        expect(copy.description).toBe("ferias.mov tem 1,8 GB. Dá pra enviar arquivos de até 500 MB.")
    })

    it("unsupported lists what converts, from the matrix, without audio", () => {
        const copy = describeProblem({ kind: "unsupported", file: file("musica.mp3") }, matrix)
        expect(copy.description).toBe(
            "musica.mp3 é um arquivo MP3. Dá pra converter vídeo (MP4, MOV, WEBM, MKV, AVI, GIF) e imagem (JPG, PNG, WEBP, HEIC, AVIF).",
        )
    })

    it("counts dropped files", () => {
        expect(describeProblem({ kind: "multiple", count: 3 }, matrix).title).toBe("Você soltou 3 arquivos")
    })
})
