"use client"

import { useEffect, useRef, useState } from "react"

/**
 * Speed and time left of something that reports a percentage (the XHR upload,
 * the compression), sampled once a second and smoothed. `total` turns the
 * percentage into units (bytes for the upload); pass 100 when only the time left
 * matters. Null until there are two samples with movement — never invents a value.
 */
export function useRate(percent: number | null, total: number) {
    const latest = useRef(percent)
    useEffect(() => {
        latest.current = percent
    }, [percent])

    const [rate, setRate] = useState<{ perSecond: number; secondsLeft: number } | null>(null)

    useEffect(() => {
        let previous: { at: number; percent: number } | null = null
        let smoothed: number | null = null
        let idle = 0
        const timer = setInterval(() => {
            const current = latest.current
            if (current === null) {
                previous = null
                return
            }
            const at = performance.now()
            if (previous && current <= previous.percent) {
                // Stalled for 3 s: a frozen speed would be a made-up number.
                if (++idle >= 3) {
                    smoothed = null
                    setRate(null)
                }
            }
            if (previous && current > previous.percent) {
                idle = 0
                const perSecond = (((current - previous.percent) / 100) * total) / ((at - previous.at) / 1000)
                smoothed = smoothed === null ? perSecond : smoothed * 0.7 + perSecond * 0.3
                setRate({ perSecond: smoothed, secondsLeft: (((100 - current) / 100) * total) / smoothed })
            }
            previous = { at, percent: current }
        }, 1000)
        return () => clearInterval(timer)
    }, [total])

    return rate
}

/** Whole seconds since the component mounted, ticking once a second ("há 14 s"). */
export function useSecondsSinceMount() {
    const [seconds, setSeconds] = useState(0)
    useEffect(() => {
        const timer = setInterval(() => setSeconds((value) => value + 1), 1000)
        return () => clearInterval(timer)
    }, [])
    return seconds
}
