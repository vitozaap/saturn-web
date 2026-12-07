"use client"

import { usePathname } from "next/navigation"

import { Logo } from "./logo"
import { NavLink } from "./nav-link"
import { INFO_PAGES } from "./nav-items"

/** Desktop only, on the public screens (the signed-in history has none). */
export function SiteFooter() {
    if (usePathname().startsWith("/history")) return null
    return (
        <footer className="hidden border-t md:block">
            <div className="mx-auto flex w-full max-w-app items-center gap-4 px-gutter py-5">
                <Logo size="sm" />
                <span className="label-mono">© 2026 Proteu</span>
                <nav aria-label="Rodapé" className="ml-auto flex gap-0.5">
                    {INFO_PAGES.map(({ href, label }) => (
                        <NavLink key={href} href={href}>
                            {label}
                        </NavLink>
                    ))}
                </nav>
            </div>
        </footer>
    )
}
