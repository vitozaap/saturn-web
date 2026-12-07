import { cn } from "@/lib/utils"

/**
 * The title's gesture word in a flattened yellow capsule that echoes the logo.
 * At most one per screen, only in the hero.
 *
 * `animate`: the word starts round and is pressed into the capsule once
 * (600ms, --ease-squish), after `delay` ms — 600 on a first load, 450 on a state swap.
 */
export function GestureWord({
    className,
    children,
    animate = false,
    delay = 600,
}: {
    className?: string
    children: React.ReactNode
    animate?: boolean
    delay?: number
}) {
    return (
        <span
            className={cn(
                "mr-[.16em] ml-[.1em] inline-block origin-[50%_62%] scale-x-110 scale-y-80 rounded-[.56em] bg-signal px-[.12em] pb-[.06em] text-signal-foreground",
                animate && "animate-gesture-in",
                className
            )}
            style={animate ? ({ "--enter-delay": `${delay}ms` } as React.CSSProperties) : undefined}
        >
            {children}
        </span>
    )
}
