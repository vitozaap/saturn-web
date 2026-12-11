"use client"

import { usePathname } from "next/navigation"

import { SidebarTrigger, useSidebar } from "@/components/ui/sidebar"
import { pageTitle } from "./nav-model"

/** Desktop only: the bar on top of the page card. Phones have the mobile header instead. */
export function AppTopbar() {
    const pathname = usePathname()
    const { open } = useSidebar()
    return (
        <div className="hidden h-[60px] shrink-0 items-center gap-3 border-b pr-4 pl-3.5 text-sm lg:flex">
            <SidebarTrigger
                size="icon"
                aria-label={open ? "Recolher menu" : "Mostrar menu"}
                aria-expanded={open}
                aria-controls="app-sidebar"
                aria-keyshortcuts="Meta+B Control+B"
                className="text-muted-foreground hover:text-foreground aria-expanded:bg-transparent aria-expanded:hover:bg-accent"
            />
            <span aria-hidden="true" className="h-[18px] w-px bg-border" />
            <span className="font-medium text-foreground">{pageTitle(pathname)}</span>
        </div>
    )
}
