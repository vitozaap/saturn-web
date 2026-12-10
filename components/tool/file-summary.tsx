import { Film } from "lucide-react"

import { cn } from "@/lib/utils"

/** Top of the card in every in-progress state: file tile, name, mono meta and the status badge. */
export function FileSummary({
    name,
    meta,
    badge,
    className,
}: {
    name: string
    meta: React.ReactNode
    badge: React.ReactNode
    className?: string
}) {
    return (
        <div className={cn("flex items-center gap-3 border-b pb-5", className)}>
            <div className="grid size-11 shrink-0 place-items-center rounded-md bg-muted text-muted-foreground">
                <Film className="size-[18px]" />
            </div>
            <div className="min-w-0 flex-1">
                <p className="truncate text-base font-medium tracking-tight" title={name}>
                    {name}
                </p>
                <p className="truncate font-mono text-2xs text-muted-foreground">{meta}</p>
            </div>
            <div className="shrink-0">{badge}</div>
        </div>
    )
}
