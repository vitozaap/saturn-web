import { describe, expect, it } from "vitest"
import { render, screen } from "@testing-library/react"

import { FORMATS_FIXTURE } from "@/lib/convert/fixtures/formats"
import { FormatPair } from "./format-pair"
import { SupportedFormats } from "./supported-formats"

describe("FormatPair", () => {
    it("default is a chip linking to the pair page", () => {
        render(<FormatPair from="MOV" to="MP4" />)
        const link = screen.getByRole("link", { name: "Converter MOV para MP4" })
        expect(link).toHaveAttribute("href", "/converter/mov-para-mp4")
    })

    it("sm is inline text, not a link", () => {
        render(<FormatPair from="HEIC" to="JPG" size="sm" />)
        expect(screen.queryByRole("link")).toBeNull()
        expect(screen.getByLabelText("HEIC para JPG")).toHaveTextContent("HEICJPG")
    })
})

describe("SupportedFormats", () => {
    it("lists video and image sources, and audio only as output from video (D-3)", () => {
        render(<SupportedFormats matrix={FORMATS_FIXTURE} />)
        expect(screen.getByText("MP4 · MOV · WEBM")).toBeInTheDocument()
        expect(screen.getByText("MKV · AVI · GIF")).toBeInTheDocument()
        expect(screen.getByText("JPG · PNG · WEBP")).toBeInTheDocument()
        expect(screen.getByText("HEIC · AVIF")).toBeInTheDocument()
        expect(screen.getByText("MP3 · M4A · WAV")).toBeInTheDocument()
        expect(screen.getByText("tirado de vídeos")).toBeInTheDocument()
    })
})
