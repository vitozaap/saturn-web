"use client"

import { useEffect } from "react"

/**
 * Moves focus to the outcome screen's title once, when it mounts (plan §9:
 * after the user's action and on the outcome, never on each SSE event).
 * Render it inside a ToolHero with `focusable`.
 */
export function FocusTitle() {
    useEffect(() => {
        document.querySelector<HTMLElement>("h1[data-focus-title]")?.focus({ preventScroll: true })
    }, [])
    return null
}
