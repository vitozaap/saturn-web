import { Progress } from "@/components/ui/progress"

/**
 * "Antes" at full width, "Depois" in proportion. Both scale to the bigger of the two.
 * `fillIn`: both bars fill from zero once (800ms, from 360ms) when the result appears.
 */
export function BeforeAfter({ before, after, fillIn = false }: { before: number; after: number; fillIn?: boolean }) {
    const max = Math.max(before, after, 1)
    return (
        <div className="grid grid-cols-[56px_1fr] items-center gap-x-3 gap-y-2.5">
            <span className="label-mono">Antes</span>
            <Progress aria-label="Tamanho original" value={(before / max) * 100} tone="muted" size="sm" fillIn={fillIn} />
            <span className="label-mono text-foreground">Depois</span>
            <Progress aria-label="Tamanho comprimido" value={(after / max) * 100} tone="signal" size="sm" fillIn={fillIn} />
        </div>
    )
}
