"use client"

import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group"
import { formatCopy } from "@/lib/convert/format-copy"
import { groupTargets } from "@/lib/convert/formats"
import type { MediaFormat } from "@/lib/types"
import { cn } from "@/lib/utils"

/**
 * One destination on C02 (sibling of the compression's PresetOption): mono
 * code, a one-word use, a line of help, the estimated size and, for the
 * recommended one, an "Ideal" tag. Selected: ink border + 1px ink ring and
 * the filled radio, so the choice never rests on colour alone.
 */
export function FormatOption({
    value,
    estimate,
    recommended = false,
}: {
    value: MediaFormat
    /** "≈ 420 MB", or "—" when the source could not be probed. */
    estimate: string
    recommended?: boolean
}) {
    const { title, description } = formatCopy(value)
    return (
        <label className="relative flex h-full cursor-pointer flex-col gap-0.5 rounded-lg border bg-card pt-3 pr-3 pb-2.5 pl-3.5 transition-[border-color,box-shadow] duration-150 ease-out hover:border-ring has-[[data-checked]]:border-foreground has-[[data-checked]]:shadow-[0_0_0_1px_var(--foreground)] has-focus-visible:ring-2 has-focus-visible:ring-ring has-focus-visible:ring-offset-2">
            <span className="mb-1.5 flex min-h-[22px] items-center gap-1.5 pr-6">
                <span className="font-mono text-base font-medium tracking-[-0.01em]">{value}</span>
            </span>
            {/* The ring lives on the label (has-focus-visible), so the radio drops its own. */}
            <RadioGroupItem
                value={value}
                aria-label={`${value}, ${title}`}
                className="absolute top-[15px] right-3 focus-visible:ring-0"
            />
            <span className="text-sm font-semibold tracking-tight">{title}</span>
            <span className="text-[12.5px] leading-snug text-muted-foreground">{description}</span>
            <span className="mt-auto flex flex-wrap items-center justify-between gap-x-1.5 gap-y-1 pt-2.5">
                <span className="font-mono text-2xs whitespace-nowrap text-muted-foreground">{estimate}</span>
                {recommended && (
                    <span className="rounded-[calc(var(--radius-sm)-3px)] bg-muted px-1 py-[3px] font-mono text-[10px] leading-none tracking-[0.02em] whitespace-nowrap uppercase">
                        Ideal
                    </span>
                )}
            </span>
        </label>
    )
}

/**
 * Every destination for the detected file, grouped by family under mono caps
 * labels, inside ONE radio group: arrow keys walk all options across families
 * and selection follows focus. The family labels are visual only.
 *
 * Columns follow the card's width (container query), not the page: 2 below
 * 30rem, 4 from it. The card's inner width is ~510px at ≥1200px viewports and
 * ~420px at 1024, where four columns would squeeze "Pra iMovie e Final Cut.".
 * (The plan said @lg/512px, which sits just above the 1200px card and would
 * never reach four columns.)
 */
export function FormatGrid({
    targets,
    value,
    onValueChange,
    estimates,
    recommended,
    className,
}: {
    targets: MediaFormat[]
    value: MediaFormat | null
    onValueChange: (value: MediaFormat) => void
    /** Estimated output size per format; missing entries show "—". */
    estimates?: Partial<Record<MediaFormat, string>>
    /** The "Ideal" destination, when it is among the targets. */
    recommended?: MediaFormat | null
    className?: string
}) {
    const groups = groupTargets(targets)
    return (
        <RadioGroup
            aria-label="Formato de saída"
            value={value}
            onValueChange={(next) => onValueChange(next as MediaFormat)}
            className={cn("@container flex flex-col gap-0", className)}
        >
            {groups.map((group, index) => (
                <div key={group.family} role="presentation" className={cn(index > 0 && "mt-[18px]")}>
                    <p role="presentation" className="label-mono mb-2">
                        {group.label}
                    </p>
                    <div role="presentation" className="grid grid-cols-2 gap-2.5 @[30rem]:grid-cols-4">
                        {group.formats.map((format) => (
                            <FormatOption
                                key={format}
                                value={format}
                                estimate={estimates?.[format] ?? "—"}
                                recommended={format === recommended}
                            />
                        ))}
                    </div>
                </div>
            ))}
        </RadioGroup>
    )
}
