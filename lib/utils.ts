import { clsx, type ClassValue } from "clsx"
import { extendTailwindMerge } from "tailwind-merge"

// The theme's custom font sizes and trackings (app/globals.css). Without them
// tailwind-merge reads `text-display-sm` as a text colour and drops it when a
// colour comes later — e.g. the Readout's 42px number shrank to 16px on
// phones once `stale` added `text-muted-foreground`.
const twMerge = extendTailwindMerge({
    extend: {
        theme: {
            text: ["2xs", "display-sm", "display", "readout"],
            tracking: ["display", "label"],
        },
    },
})

export function cn(...inputs: ClassValue[]) {
    return twMerge(clsx(inputs))
}

/**
 * Grows a small control's hit area to 44px (plan §9) without changing how it
 * looks: a 32px `sm` button gets 6px of invisible pseudo-element on each side.
 */
export const touchTarget = "relative after:absolute after:-inset-1.5 after:content-['']"
