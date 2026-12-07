import { Progress } from "@/components/ui/progress"

/** "Antes" at full width, "Depois" in proportion. Both scale to the bigger of the two. */
export function BeforeAfter({ before, after }: { before: number; after: number }) {
    const max = Math.max(before, after, 1)
    return (
        <div className="grid grid-cols-[56px_1fr] items-center gap-x-3 gap-y-2.5">
            <span className="label-mono">Antes</span>
            <Progress aria-label="Tamanho original" value={(before / max) * 100} tone="muted" size="sm" />
            <span className="label-mono text-foreground">Depois</span>
            <Progress aria-label="Tamanho comprimido" value={(after / max) * 100} tone="signal" size="sm" />
        </div>
    )
}
