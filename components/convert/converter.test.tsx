import { describe, expect, it, vi } from "vitest"
import { render, screen } from "@testing-library/react"
import userEvent from "@testing-library/user-event"

import { FORMATS_FIXTURE } from "@/lib/convert/fixtures/formats"

vi.mock("@/lib/useIsRegistered", () => ({ useIsRegistered: () => ({ isRegistered: false, pending: false }) }))
// The browser's decoders are not in jsdom; the probe is covered by the e2e run.
vi.mock("@/lib/hooks/use-probe", () => ({ useProbe: () => ({}) }))

import { Converter } from "./converter"

// A minimal MP4 header ("ftyp isom") file-type recognizes.
const MP4 = new Uint8Array([0, 0, 0, 0x18, 0x66, 0x74, 0x79, 0x70, 0x69, 0x73, 0x6f, 0x6d, 0, 0, 2, 0, 0x69, 0x73, 0x6f, 0x6d, 0x69, 0x73, 0x6f, 0x32, ...new Array(32).fill(0)])
const PNG = new Uint8Array([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a, 0, 0, 0, 0x0d, 0x49, 0x48, 0x44, 0x52, ...new Array(32).fill(0)])

function input() {
    return document.querySelector<HTMLInputElement>('input[type="file"]')!
}

describe("Converter (C01 → C02)", () => {
    it("starts on C01 without naming audio as a source", () => {
        render(<Converter matrix={FORMATS_FIXTURE} />)
        expect(screen.getByRole("heading", { level: 1 })).toHaveTextContent("Outro formato, mesmo arquivo.")
        expect(screen.getByText("Converter · vídeo e imagem")).toBeInTheDocument()
        expect(screen.getByLabelText("Escolher um arquivo para converter")).toBeInTheDocument()
    })

    it("refuses an unsupported file in place, then detects an image and swaps to C02", async () => {
        const user = userEvent.setup({ applyAccept: false })
        render(<Converter matrix={FORMATS_FIXTURE} />)

        await user.upload(input(), new File(["%PDF"], "contrato.pdf", { type: "application/pdf" }))
        expect(await screen.findByRole("alert")).toHaveTextContent("Esse formato a gente ainda não converte")

        await user.upload(input(), new File([PNG], "foto-praia.png", { type: "image/png" }))
        expect(await screen.findByText("Passo 1 de 3 · imagem detectada")).toBeInTheDocument()
        expect(screen.getByText("foto-praia.png", { selector: "p" })).toBeInTheDocument()

        await user.click(screen.getByRole("button", { name: "Trocar" }))
        expect(await screen.findByText("Converter · vídeo e imagem")).toBeInTheDocument()
        expect(screen.queryByRole("alert")).toBeNull()
    })

    it("C02 pre-selects the recommended target, never offers the source, and submits the choice", async () => {
        const onSubmit = vi.fn()
        const user = userEvent.setup({ applyAccept: false })
        render(<Converter matrix={FORMATS_FIXTURE} onSubmit={onSubmit} />)

        await user.upload(input(), new File([MP4], "entrevista.mov", { type: "video/quicktime" }))
        expect(await screen.findByText("Passo 1 de 3 · vídeo detectado")).toBeInTheDocument()
        expect(screen.getByText("7 formatos compatíveis")).toBeInTheDocument()
        expect(screen.queryByRole("radio", { name: /^MOV/ })).toBeNull()
        expect(screen.getByRole("radio", { name: /^MP4/ })).toHaveAttribute("aria-checked", "true")
        expect(screen.getAllByText("Ideal")).toHaveLength(1)

        await user.click(screen.getByRole("radio", { name: /^GIF/ }))
        // Desktop and phone CTAs are both in the DOM (one hidden by CSS).
        const [cta] = screen.getAllByRole("button", { name: "Converter para GIF" })
        await user.click(cta)
        expect(onSubmit).toHaveBeenCalledWith(expect.objectContaining({ format: "MOV" }), "GIF")
    })

    it("a [par] page pre-selects its target when the detected source matches", async () => {
        const user = userEvent.setup({ applyAccept: false })
        render(<Converter matrix={FORMATS_FIXTURE} initialPair={{ from: "MOV", to: "MP3" }} />)
        await user.upload(input(), new File([MP4], "entrevista.mov", { type: "video/quicktime" }))
        expect(await screen.findByRole("radio", { name: /^MP3/ })).toHaveAttribute("aria-checked", "true")
    })
})
