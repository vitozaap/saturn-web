"use client"

import { useState } from "react"
import { AnimatePresence, m } from "motion/react"

import { ToolLayout } from "@/components/tool/tool-layout"
import { Card } from "@/components/ui/card"
import { cardSwap, heroSwap } from "@/lib/motion"
import { cn } from "@/lib/utils"

/**
 * The state-swap pattern every tool screen shares (design system §8, "troca de
 * estado"): the layout and the card stay mounted, only what changed moves.
 *
 * - First load: the hero staggers in (`enter`) and the card rises at 240ms.
 * - After a swap: the hero copy fades in place (300ms, `heroSwap`) and the
 *   card's inner blocks rise 0/120/240/360ms (`cardSwap` + `stagger-swap`).
 *   The card's height changes without animating.
 * - "Swapped" is sticky: going back to the first screen ("Comprimir outro",
 *   "Converter outro") never replays the first-load entrance.
 *
 * `screen` is the swap key: a new value swaps, anything else (progress ticks,
 * a reconnect inside the same screen) does not.
 */
export function ScreenSwap({
    screen,
    hero,
    children,
    after,
    cardSize = "default",
    cardClassName,
}: {
    screen: string
    /** The hero for this screen; `enter` is true only on the first load. */
    hero: (enter: boolean) => React.ReactNode
    /** The card's content for this screen. */
    children: React.ReactNode
    /** Below the card (phones/tablets). On a swap it rises after the card's blocks. */
    after?: (className: string | undefined) => React.ReactNode
    cardSize?: React.ComponentProps<typeof Card>["size"]
    cardClassName?: string
}) {
    const [previous, setPrevious] = useState(screen)
    const [swapped, setSwapped] = useState(false)
    if (previous !== screen) {
        setPrevious(screen)
        setSwapped(true)
    }

    return (
        <ToolLayout
            hero={
                <AnimatePresence mode="wait" initial={false}>
                    <m.div key={screen} className="min-w-0" {...heroSwap}>
                        {hero(!swapped)}
                    </m.div>
                </AnimatePresence>
            }
        >
            <Card size={cardSize} className={cardClassName}>
                <AnimatePresence mode="wait" initial={false}>
                    <m.div key={screen} className={cn(swapped && "stagger stagger-swap")} {...cardSwap}>
                        {children}
                    </m.div>
                </AnimatePresence>
            </Card>
            {after?.(cn(swapped && "animate-enter [--enter-delay:360ms]") || undefined)}
        </ToolLayout>
    )
}
