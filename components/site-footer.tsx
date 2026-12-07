"use client"

import { usePathname } from "next/navigation"

import { Logo } from "./logo"
import { NavLink } from "./nav-link"
import { INFO_PAGES } from "./nav-items"

/**
 * On the public screens (the signed-in history has none). Below 640px the
 * copyright goes and the links keep to one line. Never animates.
 */
export function SiteFooter() {
    if (usePathname().startsWith("/history")) return null
    return (
        <footer className="border-t">
            <div className="mx-auto flex w-full max-w-app items-center gap-4 px-4 py-5 md:px-gutter">
                <Logo size="sm" />
                <span className="label-mono max-sm:hidden">© 2026 Proteu</span>
                <nav aria-label="Rodapé" className="ml-auto flex gap-0.5 whitespace-nowrap">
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
