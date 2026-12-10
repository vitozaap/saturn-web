"use client"

import Link from "next/link"
import { usePathname } from "next/navigation"

import { Logo } from "@/components/logo"
import { buttonVariants } from "@/components/ui/button"
import { touchTarget } from "@/lib/utils"

/**
 * The sign-in screens have no sidebar: just the logo and the way to the other
 * screen (Entrar ↔ Criar conta). The code and password screens have nothing to switch to.
 */
export function AuthHeader() {
    const path = usePathname()
    const action =
        path === "/login"
            ? { href: "/register", label: "Criar conta" }
            : path === "/register"
              ? { href: "/login", label: "Entrar" }
              : null

    return (
        <header className="border-b">
            <div className="mx-auto flex h-14 w-full max-w-app items-center gap-8 px-4 md:h-16 md:px-gutter">
                <Link
                    href="/"
                    aria-label="Proteu, início"
                    className="flex items-center rounded-sm outline-none focus-visible:ring-3 focus-visible:ring-ring/45"
                >
                    <Logo />
                </Link>
                {action && (
                    <Link
                        href={action.href}
                        className={buttonVariants({ variant: "outline", size: "sm", className: `ml-auto ${touchTarget}` })}
                    >
                        {action.label}
                    </Link>
                )}
            </div>
        </header>
    )
}
