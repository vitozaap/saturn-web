"use client"

import { useEffect, useState } from "react"

import type { Preset } from "@/lib/types"
import { CapturedFrame, PRESET_ENCODE, REFERENCE_ENCODE, captureFrame, encodeFrame } from "@/lib/video"

type CaptureState = { file: File; preset: Preset; frame: CapturedFrame; before: string | null; after: string | null }

/**
 * Extracts a frame from the local file for the result's before/after preview:
 * `before` is the frame as captured, `after` the same frame re-encoded with the
 * preset's simulated loss. Both are blob URLs; null means either "still
 * working" or "codec not supported", which callers render the same way.
 *
 * Call this from the container that owns the machine, not from the result
 * screen: the result only shows up in `completed`, but capturing on drop uses
 * the upload and processing window, so the frames are already in memory by then.
 *
 * The `file` dependency must be the File itself, never the machine snapshot —
 * a fresh context object on every UPLOAD_PROGRESS would restart the capture
 * dozens of times per second. The File identity survives `assign`, and the
 * preset only changes with a new SUBMIT (RETRY keeps both).
 */
export function usePosterPair(file: File | null, preset: Preset) {
    const [captured, setCaptured] = useState<CaptureState | null>(null)

    // Each state carries the inputs that produced it, so a previous file's frames
    // are filtered out here rather than reset from inside an effect.
    const current = captured && captured.file === file && captured.preset === preset ? captured : null
    const frame = current?.frame ?? null

    useEffect(() => {
        if (!file) return

        let cancelled = false
        let owned: CapturedFrame | null = null
        const urls: string[] = []

        void (async () => {
            const next = await captureFrame(file)
            if (!next) return
            if (cancelled) {
                next.close()
                return
            }
            owned = next

            const [before, after] = await Promise.all([
                encodeFrame(next, REFERENCE_ENCODE),
                encodeFrame(next, PRESET_ENCODE[preset]),
            ])
            // Teardown may have happened while we were encoding. Revoke rather
            // than set state, or the blob URLs leak for the page's lifetime.
            // This is also what makes StrictMode's double invoke correct in dev.
            if (cancelled) {
                if (before) URL.revokeObjectURL(before)
                if (after) URL.revokeObjectURL(after)
                return
            }

            if (before) urls.push(before)
            if (after) urls.push(after)
            setCaptured({ file, preset, frame: next, before, after })
        })()

        return () => {
            cancelled = true
            owned?.close()
            for (const url of urls) URL.revokeObjectURL(url)
        }
    }, [file, preset])

    return {
        before: current?.before ?? null,
        after: current?.after ?? null,
        ready: current?.before != null,
        // Already decoded while capturing the frame — exposed so callers
        // don't need a second video probe for the duration.
        width: frame?.width ?? null,
        height: frame?.height ?? null,
        duration: frame?.duration ?? null,
    }
}
