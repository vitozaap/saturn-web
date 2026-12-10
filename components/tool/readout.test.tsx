import { describe, expect, it } from "vitest"
import { render, screen } from "@testing-library/react"

import { announcement, Readout } from "./readout"

describe("Readout announcements", () => {
    it("announces status changes and 25% milestones, not every tick", () => {
        const label = "Conversão do arquivo"
        expect(announcement({ value: null, placeholder: "Na fila", label })).toBe("Conversão do arquivo: Na fila")
        expect(announcement({ value: 3, label })).toBe("Conversão do arquivo: 0%")
        expect(announcement({ value: 24.4, label })).toBe("Conversão do arquivo: 0%")
        expect(announcement({ value: 26, label })).toBe("Conversão do arquivo: 25%")
        expect(announcement({ value: 74, label })).toBe("Conversão do arquivo: 50%")
        expect(announcement({ value: 100, label })).toBe("Conversão do arquivo: 100%")
        expect(announcement({ value: 71, stale: true, label })).toBe("Conversão do arquivo: sem conexão. Última leitura, 71%")
    })

    it("hides the big number from assistive tech and keeps one polite status region", () => {
        render(<Readout label="Envio do arquivo" value={42} />)
        expect(screen.getByRole("status")).toHaveTextContent("Envio do arquivo: 25%")
        expect(screen.getByText("42", { exact: false }).closest("[aria-hidden]")).not.toBeNull()
        expect(screen.getByRole("progressbar", { name: "Envio do arquivo" })).toBeInTheDocument()
    })
})
