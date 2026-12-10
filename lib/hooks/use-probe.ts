"use client"

import { useEffect, useState } from "react"

import { probeMedia, type DetectedFile, type MediaProbe } from "@/lib/media"

/** Duration/dimensions of the detected file, once the browser read them ({} while pending or when it can't). */
export function useProbe(detected: DetectedFile | null): MediaProbe {
    const [result, setResult] = useState<{ file: File; probe: MediaProbe } | null>(null)

    useEffect(() => {
        if (!detected) return
        let cancelled = false
        probeMedia(detected.file, detected.kind).then((probe) => {
            if (!cancelled) setResult({ file: detected.file, probe })
        })
        return () => {
            cancelled = true
        }
    }, [detected])

    // A probe for a previous file never leaks onto the next one.
    return result && result.file === detected?.file ? result.probe : {}
}
