"use client"

import { m } from "motion/react"

import { fadeIn } from "@/lib/motion"

type EntranceProps = {
    delay?: number
    className?: string
    children: React.ReactNode
}

/**
 * Single-block screen entrance (design system §8): fade + 4px, ease-out.
 * Server components can use it around their content — children cross the
 * boundary untouched.
 */
export function Entrance({ delay = 0, className, children }: EntranceProps) {
    return (
        <m.div className={className} {...fadeIn} transition={{ ...fadeIn.transition, delay }}>
            {children}
        </m.div>
    )
}
