import { cn } from "@/lib/utils"

/** Mono label over a mono value. `signal` puts the number on a yellow plate: once per screen. */
export function Stat({
    label,
    value,
    caption,
    tone = "default",
    className,
}: {
    label: string
    value: string
    caption?: React.ReactNode
    tone?: "default" | "signal"
    className?: string
}) {
    return (
        <div className={cn("min-w-0 p-4 md:px-6 md:py-5", className)}>
            <p className="label-mono">{label}</p>
            <p
                className={cn(
                    "mt-1.5 font-mono text-2xl font-medium tracking-[-0.04em] tabular-nums",
                    tone === "signal" && "-mx-1.5 inline-block rounded-sm bg-signal px-1.5 text-signal-foreground"
                )}
            >
                {value}
            </p>
            {caption && <p className="mt-1 text-xs text-pretty text-muted-foreground">{caption}</p>}
        </div>
    )
}

/** Stats side by side with thin dividers. */
export function StatGrid({ className, ...props }: React.ComponentProps<"div">) {
    return (
        <div
            className={cn(
                "grid overflow-hidden rounded-md border bg-card *:border-border [&>*+*]:border-l",
                className
            )}
            {...props}
        />
    )
}
