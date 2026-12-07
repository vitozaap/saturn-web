"use client"

import { useEffect, useState } from "react"

import { CapturedFrame, REFERENCE_ENCODE, captureFrame, encodeFrame } from "@/lib/video"

type CaptureState = { file: File; frame: CapturedFrame; url: string | null }

/**
 * Extracts a frame from the local file for the result's video preview. The
 * poster is a blob URL; null means either "still working" or "codec not
 * supported", which callers render the same way (the placeholder).
 *
 * Call this from the container that owns the machine, not from the result
 * screen: the result only shows up in `completed`, but capturing on drop uses
 * the upload and processing window, so the frame is already in memory by then.
 *
 * The `file` dependency must be the File itself, never the machine snapshot —
 * a fresh context object on every UPLOAD_PROGRESS would restart the capture
 * dozens of times per second. The File identity survives `assign`.
 */
export function usePosterPair(file: File | null) {
    const [captured, setCaptured] = useState<CaptureState | null>(null)

    // Each state carries the file that produced it, so a previous file's frame is
    // filtered out here rather than reset from inside an effect.
    const current = captured && captured.file === file ? captured : null
    const frame = current?.frame ?? null

    useEffect(() => {
        if (!file) return

        let cancelled = false
        let owned: CapturedFrame | null = null
        let url: string | null = null

        void (async () => {
            const next = await captureFrame(file)
            if (!next) return
            if (cancelled) {
                next.close()
                return
            }
            owned = next

            const reference = await encodeFrame(next, REFERENCE_ENCODE)
            // Teardown may have happened while we were encoding. Revoke rather
            // than set state, or the blob URL leaks for the page's lifetime.
            // This is also what makes StrictMode's double invoke correct in dev.
            if (cancelled) {
                if (reference) URL.revokeObjectURL(reference)
                return
            }

            url = reference
            setCaptured({ file, frame: next, url: reference })
        })()

        return () => {
            cancelled = true
            owned?.close()
            if (url) URL.revokeObjectURL(url)
        }
    }, [file])

    return {
        before: current?.url ?? null,
        ready: current?.url != null,
        // Already decoded while capturing the poster frame — exposed so callers
        // don't need a second video probe for the duration.
        width: frame?.width ?? null,
        height: frame?.height ?? null,
        duration: frame?.duration ?? null,
    }
}
