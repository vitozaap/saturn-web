import { cn } from "@/lib/utils"

/**
 * The title's gesture word in a flattened yellow capsule that echoes the logo.
 * At most one per screen, only in the hero.
 */
export function GestureWord({ className, children }: { className?: string; children: React.ReactNode }) {
    return (
        <span
            className={cn(
                "mr-[.16em] ml-[.1em] inline-block origin-[50%_62%] scale-x-110 scale-y-80 rounded-[.56em] bg-signal px-[.12em] pb-[.06em] text-signal-foreground",
                className
            )}
        >
            {children}
        </span>
    )
}
