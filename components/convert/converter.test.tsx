import { describe, expect, it, vi } from "vitest"
import { act, render, screen, waitFor } from "@testing-library/react"
import { fromCallback, fromPromise } from "xstate"
import userEvent from "@testing-library/user-event"

import { FORMATS_FIXTURE } from "@/lib/convert/fixtures/formats"
import { converterMachine } from "@/lib/convert/machine"

vi.mock("@/lib/useIsRegistered", () => ({ useIsRegistered: () => ({ isRegistered: false, pending: false }) }))
// The browser's decoders are not in jsdom; the probe is covered by the e2e run.
vi.mock("@/lib/hooks/use-probe", () => ({ useProbe: () => ({}) }))
// The result preview asks the API for a URL; not under test here.
vi.mock("@/lib/api", async (original) => ({
    ...(await original<typeof import("@/lib/api")>()),
    requestConversionDownload: vi.fn().mockResolvedValue("https://s3/get"),
}))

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

    it("runs C02 → upload → conversion → result → Converter outro", async () => {
        const created: unknown[] = []
        let upload: ((event: unknown) => void) | null = null
        let stream: ((event: unknown) => void) | null = null
        const logic = converterMachine.provide({
            actors: {
                createJob: fromPromise(async ({ input }) => {
                    created.push(input.params)
                    return { jobId: "018f8a1e-7b2c-7000-8000-1c2d3e4f5a6b", uploadUrl: "https://s3/put", contentType: input.params.contentType }
                }),
                uploadFile: fromCallback(({ sendBack }) => {
                    upload = sendBack as (event: unknown) => void
                }),
                confirmUpload: fromPromise<void, { jobId: string }>(async () => {}),
                streamJob: fromCallback(({ sendBack }) => {
                    stream = sendBack as (event: unknown) => void
                }),
                download: fromPromise(async () => "https://s3/get"),
            },
        })
        const user = userEvent.setup({ applyAccept: false })
        render(<Converter matrix={FORMATS_FIXTURE} logic={logic} />)

        await user.upload(input(), new File([MP4], "entrevista.mov", { type: "video/quicktime" }))
        expect(await screen.findByText("7 formatos compatíveis")).toBeInTheDocument()
        expect(screen.queryByRole("radio", { name: /^MOV/ })).toBeNull()
        expect(screen.getByRole("radio", { name: /^MP4/ })).toHaveAttribute("aria-checked", "true")
        expect(screen.getAllByText("Ideal")).toHaveLength(1)

        await user.click(screen.getByRole("radio", { name: /^GIF/ }))
        // Desktop and phone CTAs are both in the DOM (one hidden by CSS).
        await user.click(screen.getAllByRole("button", { name: "Converter para GIF" })[0])

        expect(await screen.findByRole("heading", { level: 1 })).toHaveTextContent("Convertendo para GIF.")
        expect(created).toEqual([{ target: "GIF", contentType: "video/quicktime" }])
        // No cancel in the converter (D-2).
        expect(screen.queryByRole("button", { name: /Cancelar/ })).toBeNull()

        await waitFor(() => expect(upload).not.toBeNull())
        act(() => upload!({ type: "UPLOAD_PROGRESS", percent: 42 }))
        // Desktop (hero) and phone (below the card) versions, one hidden by CSS.
        expect(screen.getAllByText("Deixe esta aba aberta").length).toBeGreaterThan(0)
        act(() => upload!({ type: "UPLOAD_DONE" }))

        await waitFor(() => expect(stream).not.toBeNull())
        act(() => stream!({ type: "STATUS", status: "QUEUED", progress: null, job: null }))
        expect(screen.getByText("Na fila")).toBeInTheDocument()
        act(() => stream!({ type: "STATUS", status: "PROCESSING", progress: 71, job: null }))
        expect(screen.getByText("71")).toBeInTheDocument()
        expect(screen.getAllByText("Pode trocar de aba").length).toBeGreaterThan(0)

        const job = {
            outputFilename: "entrevista.gif",
            sourceSize: "2000",
            outputSize: "500",
            createdAt: "2026-12-10T10:00:00.000Z",
            completedAt: "2026-12-10T10:00:03.000Z",
        }
        act(() => stream!({ type: "STATUS", status: "COMPLETED", progress: null, job }))
        expect(await screen.findByRole("heading", { level: 1 })).toHaveTextContent("Agora é GIF.")
        // The outcome takes focus once (plan §9), so a screen reader hears it.
        await waitFor(() => expect(screen.getByRole("heading", { level: 1 })).toHaveFocus())
        expect(screen.getByText("Pronto · em 3 s")).toBeInTheDocument()
        expect(screen.getByText("entrevista.gif")).toBeInTheDocument()
        expect(screen.getByRole("button", { name: "Baixar GIF" })).toBeInTheDocument()
        expect(screen.getByText(/Disponível por 24h/)).toBeInTheDocument()
        // D-8: no bridge to the compression.
        expect(screen.queryByText(/Comprimir este vídeo/)).toBeNull()

        await user.click(screen.getByRole("button", { name: "Converter outro" }))
        expect(await screen.findByText("Converter · vídeo e imagem")).toBeInTheDocument()
    })

    it("a [par] page pre-selects its target when the detected source matches", async () => {
        const user = userEvent.setup({ applyAccept: false })
        render(<Converter matrix={FORMATS_FIXTURE} initialPair={{ from: "MOV", to: "MP3" }} />)
        await user.upload(input(), new File([MP4], "entrevista.mov", { type: "video/quicktime" }))
        expect(await screen.findByRole("radio", { name: /^MP3/ })).toHaveAttribute("aria-checked", "true")
    })
})
