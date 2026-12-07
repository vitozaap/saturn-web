import { cn } from "@/lib/utils"

type EntranceProps = {
    /** Delay in ms. */
    delay?: number
    className?: string
    children: React.ReactNode
}

/** Single-block entrance (CSS `animate-enter`). Kept until the history and auth screens move to their own choreography. */
export function Entrance({ delay = 0, className, children }: EntranceProps) {
    return (
        <div className={cn("animate-enter", className)} style={{ "--enter-delay": `${delay}ms` } as React.CSSProperties}>
            {children}
        </div>
    )
}
