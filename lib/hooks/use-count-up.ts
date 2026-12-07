"use client"

import { useEffect, useState } from "react"
import { animate, useReducedMotion } from "motion/react"

import { duration as durations, ease } from "@/lib/motion"

/**
 * Counts from 0 to `target` once per mount (600ms, cubic ease-out), for the
 * result's saving. With reduced motion it returns the final value straight away.
 */
export function useCountUp(target: number, { delay = 0, duration = durations.countUp } = {}) {
    const reduce = useReducedMotion()
    const [value, setValue] = useState(0)

    useEffect(() => {
        if (reduce) return
        const controls = animate(0, target, { duration, delay, ease: ease.countUp, onUpdate: setValue })
        return () => controls.stop()
    }, [target, delay, duration, reduce])

    return reduce ? target : value
}
