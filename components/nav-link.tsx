"use client"

import Link from "next/link"
import { usePathname } from "next/navigation"

import { cn } from "@/lib/utils"

export function NavLink({ href, className, children }: { href: string; className?: string; children: React.ReactNode }) {
    const pathname = usePathname()
    // "/" is exact; other sections own their sub-pages (/converter/mov-para-mp4).
    const active = href === "/" ? pathname === "/" : pathname === href || pathname.startsWith(`${href}/`)
    return (
        <Link
            href={href}
            aria-current={active ? "page" : undefined}
            className={cn(
                "inline-flex h-8 items-center rounded-md px-2.5 text-sm text-muted-foreground outline-none transition-colors hover:bg-accent hover:text-foreground focus-visible:ring-3 focus-visible:ring-ring/45",
                active && "font-medium text-foreground",
                className
            )}
        >
            {children}
        </Link>
    )
}
