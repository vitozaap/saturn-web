import Link from "next/link"
import { ArrowRight } from "lucide-react"

import { pairSlug } from "@/lib/convert/formats"
import type { MediaFormat } from "@/lib/types"
import { cn } from "@/lib/utils"

/**
 * A conversion written "MOV → MP4" in mono caps: source muted, destination in
 * ink. `default` is a bordered chip linking to the pair's page (C01 "Mais
 * usadas"); `sm` is inline text for meta lines (C04 eyebrow, Histórico).
 */
export function FormatPair({
    from,
    to,
    size = "default",
    href,
    className,
}: {
    from: MediaFormat
    to: MediaFormat
    size?: "default" | "sm"
    /** Chip target; defaults to /converter/{from}-para-{to}. `null` renders an inert chip. */
    href?: string | null
    className?: string
}) {
    const label = `${from} para ${to}`
    const content = (
        <>
            <span className="text-muted-foreground">{from}</span>
            <ArrowRight
                aria-hidden
                className={cn("shrink-0 text-muted-foreground", size === "sm" ? "size-2.5" : "size-3")}
            />
            <span className="font-medium text-foreground">{to}</span>
        </>
    )

    if (size === "sm") {
        return (
            <span
                aria-label={label}
                className={cn(
                    "inline-flex items-center gap-1 font-mono text-2xs tracking-label whitespace-nowrap uppercase",
                    className,
                )}
            >
                {content}
            </span>
        )
    }

    const chip =
        "inline-flex h-8 items-center gap-1.5 rounded-md border bg-card px-3 font-mono text-xs tracking-label whitespace-nowrap uppercase"

    if (href === null) {
        return (
            <span aria-label={label} className={cn(chip, className)}>
                {content}
            </span>
        )
    }

    return (
        <Link
            href={href ?? `/converter/${pairSlug(from, to)}`}
            aria-label={`Converter ${label}`}
            className={cn(
                chip,
                "outline-none transition-[border-color] duration-150 ease-out hover:border-foreground focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2",
                className,
            )}
        >
            {content}
        </Link>
    )
}
