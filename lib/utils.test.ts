import { describe, expect, it } from "vitest"

import { cn } from "./utils"

describe("cn", () => {
    it("keeps the theme's custom font sizes next to a text colour", () => {
        expect(cn("text-display-sm md:text-display", "text-muted-foreground")).toBe(
            "text-display-sm md:text-display text-muted-foreground",
        )
        expect(cn("text-readout", "text-signal-foreground")).toBe("text-readout text-signal-foreground")
    })

    it("still resolves real conflicts", () => {
        expect(cn("text-sm", "text-display")).toBe("text-display")
        expect(cn("tracking-tight", "tracking-label")).toBe("tracking-label")
    })
})
