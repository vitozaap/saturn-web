import { Check, LoaderCircle, X } from "lucide-react"

import { cn } from "@/lib/utils"

export type StepState = "done" | "active" | "pending" | "failed"

const MARKER: Record<StepState, string> = {
    done: "bg-primary text-primary-foreground",
    active: "bg-signal text-signal-foreground",
    pending: "ring-[1.5px] ring-inset ring-input",
    failed: "bg-destructive text-destructive-foreground",
}

export function Step({
    state,
    title,
    meta,
    value,
}: {
    state: StepState
    title: string
    meta?: string
    value?: string
}) {
    return (
        <li className="flex items-center gap-3 py-2.5">
            <span className={cn("grid size-6 shrink-0 place-items-center rounded-full", MARKER[state])}>
                {state === "done" && <Check className="size-3" strokeWidth={3} />}
                {state === "active" && <LoaderCircle className="size-3.5 animate-spin" strokeWidth={2.5} />}
                {state === "failed" && <X className="size-3" strokeWidth={3} />}
            </span>
            <div className="min-w-0 flex-1">
                <p
                    className={cn(
                        "text-sm font-medium",
                        state === "pending" && "text-muted-foreground",
                        state === "failed" && "text-destructive"
                    )}
                >
                    {title}
                </p>
                {meta && <p className="truncate text-xs text-muted-foreground">{meta}</p>}
            </div>
            <span
                className={cn(
                    "shrink-0 font-mono text-xs tabular-nums text-muted-foreground",
                    state === "failed" && "text-destructive"
                )}
            >
                {value ?? "–"}
            </span>
        </li>
    )
}

/** Vídeo enviado → Comprimindo → Pronto para baixar. */
export function CompressionSteps({ children, className }: { children: React.ReactNode; className?: string }) {
    return (
        <ol aria-label="Etapas" className={cn("border-t pt-1.5", className)}>
            {children}
        </ol>
    )
}
