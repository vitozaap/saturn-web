import { Progress } from "@/components/ui/progress"
import { cn } from "@/lib/utils"

type ReadoutProps = {
    /** The live percentage. Null = nothing real to show yet: the bar goes indeterminate. */
    value: number | null
    /** Replaces the big number while `value` is null ("Na fila", "Iniciando"). Never a made-up %. */
    placeholder?: string
    /** Mono caption on the right ("4,2 MB/s · ~22 s restantes"). */
    legend?: React.ReactNode
    /** default = upload (ink bar), signal = compression (yellow striped bar). */
    tone?: "default" | "signal"
    /** No connection: muted number and bar. */
    stale?: boolean
    label: string
}

/** The one live number of the screen, with its bar underneath. */
export function Readout({ value, placeholder, legend, tone = "default", stale = false, label }: ReadoutProps) {
    const rounded = value === null ? null : Math.round(value)
    return (
        <div>
            <div className="flex items-end justify-between gap-4" aria-live="polite">
                {rounded === null ? (
                    <p className="pb-1 text-3xl font-semibold tracking-display">{placeholder}</p>
                ) : (
                    <p
                        className={cn(
                            "font-mono text-display-sm leading-[0.9] font-medium tracking-[-0.06em] tabular-nums md:text-display",
                            stale && "text-muted-foreground"
                        )}
                    >
                        {rounded}
                        {/* D-12: stale number in muted-foreground (5,3:1); the decorative unit drops to ring. */}
                        <span className={stale ? "text-ring" : "text-muted-foreground"}>%</span>
                    </p>
                )}
                {legend && <p className="label-mono pb-1 text-right">{legend}</p>}
            </div>
            <Progress
                className="mt-[18px]"
                aria-label={label}
                value={rounded}
                tone={stale ? "muted" : tone}
                striped={tone === "signal" && !stale}
            />
        </div>
    )
}
