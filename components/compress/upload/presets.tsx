"use client"

import { Controller, useFormContext } from "react-hook-form"

import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group"
import { cn } from "@/lib/utils"
import { items, type PresetItem } from "./items"
import { ICompressionForm } from "./validation"

function PresetOption({ item, selected, onSelect }: { item: PresetItem; selected: boolean; onSelect: () => void }) {
    return (
        <label
            onClick={onSelect}
            className="relative flex h-full cursor-pointer flex-col gap-1 rounded-lg border bg-card p-3.5 transition-[border-color,box-shadow] hover:border-ring has-[[data-checked]]:border-foreground has-[[data-checked]]:shadow-[0_0_0_1px_var(--foreground)]"
        >
            <span className="mb-2 flex items-center gap-2">
                <span className="label-mono">{item.selector}</span>
                {item.recommended && (
                    <span className="rounded-[calc(var(--radius-sm)-3px)] bg-muted px-[5px] py-[3px] font-mono text-[10px] leading-none uppercase tracking-label">
                        Recomendado
                    </span>
                )}
                <RadioGroupItem value={item.selector} aria-label={item.title} className="ml-auto" />
            </span>
            <span className="text-base font-semibold tracking-tight">{item.title}</span>
            <span className="text-[13px] leading-snug text-muted-foreground">{item.description}</span>
            <span className="mt-auto flex flex-col gap-1.5 pt-3.5">
                <span className="block h-1 overflow-hidden rounded-full bg-muted">
                    <span
                        className={cn("block h-full rounded-full", selected ? "bg-foreground" : "bg-input")}
                        style={{ width: `${item.estimate}%` }}
                    />
                </span>
                <span className="font-mono text-2xs text-muted-foreground">≈ {item.estimate}% do original</span>
            </span>
        </label>
    )
}

export function Presets() {
    const { control } = useFormContext<ICompressionForm>()
    return (
        <div className="flex flex-col gap-3">
            <h2 id="preset-label" className="text-sm font-medium tracking-tight">
                Nível de compressão
            </h2>
            <Controller
                control={control}
                name="preset"
                render={({ field }) => (
                    <RadioGroup
                        aria-labelledby="preset-label"
                        name={field.name}
                        value={field.value}
                        onValueChange={field.onChange}
                        className="grid-cols-1 md:grid-cols-3"
                    >
                        {items.map((item) => (
                            <PresetOption
                                key={item.selector}
                                item={item}
                                selected={field.value === item.selector}
                                onSelect={() => field.onChange(item.selector)}
                            />
                        ))}
                    </RadioGroup>
                )}
            />
        </div>
    )
}
