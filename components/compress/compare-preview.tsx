"use client"

import { useState } from "react"
import { ChevronsLeftRight, Film } from "lucide-react"

import { Slider } from "@/components/ui/slider"
import { formatBytes, formatDuration } from "@/lib/format"

/*
 * Overlays sit on the user's own photo, so they use fixed white/ink instead of
 * theme tokens: same look in light and dark (Doop "Compare" component).
 */
const TAG = "pointer-events-none absolute top-3.5 inline-flex items-center gap-1.5 rounded-sm px-2 py-[5px] font-mono text-2xs tracking-label uppercase tabular-nums"
const SCRIM = "bg-[rgb(17_17_16/.72)] text-white"

type ComparePreviewProps = {
    /** The frame as captured (blob URL). */
    before: string | null
    /** The same frame with the preset's simulated loss (blob URL). */
    after: string | null
    beforeSize: number
    afterSize: number | null
    duration: number | null
    name: string
}

/**
 * Top of the result card: one frame of the user's video, original on the left and
 * an approximation of the chosen preset's loss on the right. The divider is the
 * shadcn Slider (Base UI): drag, click anywhere and arrow keys/Home/End come from it;
 * its own parts are invisible and the line + handle are drawn from `--pos`.
 * Without an "after" frame it falls back to the plain frame; without any, to a placeholder.
 */
export function ComparePreview({ before, after, beforeSize, afterSize, duration, name }: ComparePreviewProps) {
    const [position, setPosition] = useState(50)
    const compare = before !== null && after !== null

    return (
        <div
            className="group relative aspect-video overflow-hidden bg-muted select-none"
            style={{ "--pos": `${position}%` } as React.CSSProperties}
        >
            {before ? (
                // Blob URLs of locally decoded frames; next/image has nothing to optimize here.
                // eslint-disable-next-line @next/next/no-img-element
                <img src={before} alt={`Quadro original de ${name}`} className="pointer-events-none absolute inset-0 size-full object-cover" />
            ) : (
                <div className="grid size-full place-items-center text-muted-foreground">
                    <Film className="size-8" />
                </div>
            )}

            {compare && (
                <>
                    <div className="absolute inset-0 [clip-path:inset(0_0_0_var(--pos))]">
                        {/* eslint-disable-next-line @next/next/no-img-element */}
                        <img
                            src={after}
                            alt={`Quadro de ${name} com a perda aproximada da compressão`}
                            className="pointer-events-none absolute inset-0 size-full object-cover"
                        />
                    </div>

                    <span className={`${TAG} ${SCRIM} left-3.5`}>
                        <span className="opacity-72">Antes</span>
                        {formatBytes(beforeSize)}
                    </span>
                    <span className={`${TAG} right-3.5 bg-white text-[rgb(17_17_16)] ring-1 ring-[rgb(17_17_16/.08)]`}>
                        <span className="opacity-60">Depois</span>
                        {afterSize !== null && formatBytes(afterSize)}
                    </span>

                    <span
                        aria-hidden="true"
                        className="pointer-events-none absolute inset-y-0 left-(--pos) -ml-px w-0.5 bg-white shadow-[0_0_0_1px_rgb(17_17_16/.14)]"
                    >
                        <span className="absolute top-1/2 left-1/2 grid size-10 -translate-1/2 place-items-center rounded-full bg-white text-[rgb(17_17_16)] shadow-[0_0_0_1px_rgb(17_17_16/.08),0_8px_20px_-8px_rgb(17_17_16/.55)] transition-[scale,box-shadow] duration-140 ease-[cubic-bezier(.23,1,.32,1)] group-active:scale-94 group-has-[:focus-visible]:ring-3 group-has-[:focus-visible]:ring-ring/45">
                            <ChevronsLeftRight className="size-[18px]" />
                        </span>
                    </span>

                    <Slider
                        value={position}
                        onValueChange={(value) => setPosition(typeof value === "number" ? value : value[0])}
                        thumbAlignment="center"
                        getAriaLabel={() => "Arraste para comparar o antes e o depois"}
                        getAriaValueText={(_, value) => `${Math.round(value)}% original`}
                        className="absolute inset-0 z-1 cursor-ew-resize [&_[data-slot=slider-control]]:h-full [&_[data-slot=slider-range]]:bg-transparent [&_[data-slot=slider-thumb]]:size-10 [&_[data-slot=slider-thumb]]:opacity-0 [&_[data-slot=slider-track]]:bg-transparent"
                    />
                </>
            )}

            {before && duration !== null && duration > 0 && (
                <span className={`pointer-events-none absolute bottom-3.5 left-3.5 z-2 rounded-full px-2.5 py-1 font-mono text-2xs tracking-label tabular-nums ${SCRIM}`}>
                    {formatDuration(duration)}
                </span>
            )}
        </div>
    )
}
