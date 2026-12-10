"use client"

import { useState } from "react"
import Link from "next/link"
import { usePathname } from "next/navigation"
import { Menu, X } from "lucide-react"

import { Logo } from "@/components/logo"
import { Button, buttonVariants } from "@/components/ui/button"
import { Sheet, SheetClose, SheetContent, SheetTitle, SheetTrigger } from "@/components/ui/sheet"
import { touchTarget } from "@/lib/utils"
import { AppSidebar } from "./app-sidebar"
import { isSignedIn, type NavUser } from "./nav-model"

/**
 * Drawer from the right: 300px, rounded on the left only. Slides in 260ms on the
 * drawer curve; with reduced motion it only fades.
 */
const drawerClass =
    "gap-0 rounded-l-lg bg-muted p-0 duration-[260ms] ease-(--ease-drawer) data-[side=right]:w-[300px] data-[side=right]:max-w-[calc(100vw-2.5rem)] data-[side=right]:border-l-0 data-[side=right]:sm:max-w-[calc(100vw-2.5rem)] data-starting-style:opacity-100 data-ending-style:opacity-100 data-[side=right]:data-starting-style:translate-x-full data-[side=right]:data-ending-style:translate-x-full motion-reduce:data-starting-style:opacity-0 motion-reduce:data-ending-style:opacity-0 motion-reduce:data-[side=right]:data-starting-style:translate-x-0 motion-reduce:data-[side=right]:data-ending-style:translate-x-0"

/** Phones and tablets (below lg): logo, Entrar without an account, and the menu that opens the sidebar. */
export function MobileHeader({ user, pending = false }: { user: NavUser | undefined; pending?: boolean }) {
    const pathname = usePathname()
    // The drawer belongs to the page it was opened on: navigating closes it.
    const [openOn, setOpenOn] = useState<string | null>(null)
    const open = openOn === pathname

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
            <Sheet open={open} onOpenChange={(next) => setOpenOn(next ? pathname : null)}>
                <SheetTrigger render={<Button variant="ghost" size="icon" aria-label="Abrir menu" className={touchTarget} />}>
                    <Menu />
                </SheetTrigger>
                <SheetContent side="right" showCloseButton={false} className={drawerClass}>
                    <SheetTitle className="sr-only">Menu</SheetTitle>
                    {/* pt-1.5 puts the logo row on the header's center line, so the X sits where the menu button was. */}
                    <AppSidebar
                        user={user}
                        pending={pending}
                        className="h-full pt-1.5"
                        logoAction={
                            <SheetClose
                                render={
                                    <Button variant="ghost" size="icon" aria-label="Fechar menu" className={`-mr-1 ${touchTarget}`} />
                                }
                            >
                                <X />
                            </SheetClose>
                        }
                    />
                </SheetContent>
            </Sheet>
        </header>
    )
}
