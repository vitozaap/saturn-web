import { useState } from "react"
import { describe, expect, it, vi } from "vitest"
import { render, screen } from "@testing-library/react"
import userEvent from "@testing-library/user-event"

import { FORMATS_FIXTURE } from "@/lib/convert/fixtures/formats"
import { targetsFor } from "@/lib/convert/formats"
import type { MediaFormat } from "@/lib/types"
import { FormatGrid } from "./format-option"

function Harness({ onChange = () => {} }: { onChange?: (value: MediaFormat) => void }) {
    const [value, setValue] = useState<MediaFormat | null>("MP4")
    return (
        <FormatGrid
            targets={targetsFor(FORMATS_FIXTURE, "MOV")}
            value={value}
            onValueChange={(next) => {
                setValue(next)
                onChange(next)
            }}
            estimates={{ MP4: "≈ 420 MB" }}
            recommended="MP4"
        />
    )
}

describe("FormatGrid", () => {
    it("renders one radio group with every valid target, grouped by family", () => {
        render(<Harness />)
        expect(screen.getAllByRole("radiogroup")).toHaveLength(1)
        expect(screen.getByRole("radiogroup", { name: "Formato de saída" })).toBeInTheDocument()
        const radios = screen.getAllByRole("radio")
        expect(radios).toHaveLength(7)
        expect(screen.queryByRole("radio", { name: /^MOV/ })).toBeNull()
        expect(screen.getByText("Vídeo")).toBeInTheDocument()
        expect(screen.getByText("Animação e áudio")).toBeInTheDocument()
    })

    it("shows the estimate, a dash without one, and Ideal only on the recommended", () => {
        render(<Harness />)
        expect(screen.getByText("≈ 420 MB")).toBeInTheDocument()
        expect(screen.getAllByText("—")).toHaveLength(6)
        expect(screen.getAllByText("Ideal")).toHaveLength(1)
    })

    it("selects by clicking anywhere on the card", async () => {
        const onChange = vi.fn()
        render(<Harness onChange={onChange} />)
        await userEvent.click(screen.getByText("Tira o som do vídeo."))
        expect(onChange).toHaveBeenLastCalledWith("MP3")
        expect(screen.getByRole("radio", { name: /^MP3/ })).toHaveAttribute("aria-checked", "true")
        expect(screen.getByRole("radio", { name: /^MP4/ })).toHaveAttribute("aria-checked", "false")
    })

    it("walks across families with the arrow keys", async () => {
        const onChange = vi.fn()
        render(<Harness onChange={onChange} />)
        screen.getByRole("radio", { name: /^MKV/ }).focus()
        await userEvent.keyboard("{ArrowRight}")
        expect(screen.getByRole("radio", { name: /^GIF/ })).toHaveFocus()
        expect(onChange).toHaveBeenLastCalledWith("GIF")
    })
})
