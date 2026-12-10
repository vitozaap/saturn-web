"use client"

import { createContext, use, useEffect, useState } from "react"

import { SIDEBAR_COOKIE } from "./nav-model"

type SidebarState = { open: boolean; toggle: () => void }

const SidebarContext = createContext<SidebarState | null>(null)

export function useSidebar() {
    const ctx = use(SidebarContext)
    if (!ctx) throw new Error("useSidebar must be used inside <SidebarProvider>")
    return ctx
}

/** The fixed sidebar only exists from lg; below that the shortcut does nothing. */
const DESKTOP = "(min-width: 64rem)"

/**
 * Desktop open/collapsed state. The first value comes from the `sidebar` cookie
 * read on the server, so a collapsed sidebar never flashes open on load. Renders
 * the shell's root with `data-state`, which the grid reads through `group/shell`.
 */
export function SidebarProvider({
    defaultOpen,
    className,
    children,
}: {
    defaultOpen: boolean
    className?: string
    children: React.ReactNode
}) {
    const [open, setOpen] = useState(defaultOpen)

    function toggle() {
        const next = !open
        setOpen(next)
        document.cookie = `${SIDEBAR_COOKIE}=${next ? "open" : "closed"}; path=/; max-age=31536000; samesite=lax`
    }

    // ⌘B / Ctrl+B, like the editors people already know.
    useEffect(() => {
        function onKeyDown(event: KeyboardEvent) {
            if (event.key.toLowerCase() !== "b" || !(event.metaKey || event.ctrlKey) || event.altKey || event.shiftKey) return
            if (!window.matchMedia(DESKTOP).matches) return
            event.preventDefault()
            toggle()
        }
        window.addEventListener("keydown", onKeyDown)
        return () => window.removeEventListener("keydown", onKeyDown)
    })

    return (
        <SidebarContext value={{ open, toggle }}>
            <div data-state={open ? "open" : "closed"} className={className}>
                {children}
            </div>
        </SidebarContext>
    )
}
