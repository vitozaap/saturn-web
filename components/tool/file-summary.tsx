import { Film, Image as ImageIcon, Music } from "lucide-react"

import { cn } from "@/lib/utils"

const MEDIA_ICON = { video: Film, image: ImageIcon, audio: Music }

/**
 * Top of the card in every in-progress state: file tile, name, mono meta and,
 * on the right, the status badge or an action (the converter's "Trocar").
 */
export function FileSummary({
    name,
    meta,
    badge,
    media = "video",
    className,
}: {
    name: string
    meta: React.ReactNode
    /** Right side: a status Badge or a small action. */
    badge?: React.ReactNode
    media?: "video" | "image" | "audio"
    className?: string
}) {
    const Icon = MEDIA_ICON[media]
    return (
        <div className={cn("flex items-center gap-3 border-b pb-5", className)}>
            <div className="grid size-11 shrink-0 place-items-center rounded-md bg-muted text-muted-foreground">
                <Icon className="size-[18px]" />
            </div>
            <div className="min-w-0 flex-1">
                <p className="truncate text-base font-medium tracking-tight" title={name}>
                    {name}
                </p>
                <p className="truncate font-mono text-2xs text-muted-foreground">{meta}</p>
            </div>
            {badge && <div className="shrink-0">{badge}</div>}
        </div>
    )
}
