"use client"

import Link from "next/link"
import { Menu } from "lucide-react"

import { Logo } from "@/components/logo"
import { Button, buttonVariants } from "@/components/ui/button"
import { useSidebar } from "@/components/ui/sidebar"
import { touchTarget } from "@/lib/utils"
import { isSignedIn, type NavUser } from "./nav-model"

/** Phones and tablets (below lg): logo, Entrar without an account, and the menu that opens the sidebar drawer. */
export function MobileHeader({ user, pending = false }: { user: NavUser | undefined; pending?: boolean }) {
    const { openMobile, setOpenMobile } = useSidebar()
    return (
        <header className="flex h-14 shrink-0 items-center gap-2 border-b px-4 lg:hidden">
            <Link
                href="/"
                aria-label="Proteu, início"
                className="mr-auto flex items-center rounded-sm outline-none focus-visible:ring-3 focus-visible:ring-ring/45"
            >
                <Logo />
            </Link>
            {!pending && !isSignedIn(user) && (
                <Link href="/login" className={buttonVariants({ variant: "outline", size: "sm", className: touchTarget })}>
                    Entrar
                </Link>
            )}
            <Button
                variant="ghost"
                size="icon"
                aria-label="Abrir menu"
                aria-expanded={openMobile}
                aria-controls="app-sidebar"
                onClick={() => setOpenMobile(true)}
                className={touchTarget}
            >
                <Menu />
            </Button>
        </header>
    )
}
