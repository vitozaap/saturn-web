import { describe, expect, it } from "vitest"

import type { DetectedFile } from "@/lib/media"
import { estimateBytes, estimatesFor, formatEstimate } from "./estimate"

const MB = 1024 * 1024

function video(sizeBytes: number): DetectedFile {
    const file = new File(["x"], "entrevista.mov")
    Object.defineProperty(file, "size", { value: sizeBytes })
    return { file, format: "MOV", kind: "VIDEO", contentType: "video/quicktime" }
}

function image(): DetectedFile {
    return { file: new File(["x"], "IMG.HEIC"), format: "HEIC", kind: "IMAGE", contentType: "image/heic" }
}

// C02's example: an 18:42 1080p MOV (sized under the 500 MB limit, D-4).
const probe1080 = { durationSeconds: 18 * 60 + 42, width: 1920, height: 1080 }

describe("estimateBytes", () => {
    it("audio is the recipe bitrate times the duration", () => {
        const source = video(450 * MB)
        expect(estimateBytes("MP3", source, probe1080)).toBeCloseTo(1122 * 23_750)
        expect(estimateBytes("M4A", source, probe1080)).toBeCloseTo(1122 * 24_000)
        expect(estimateBytes("WAV", source, probe1080)).toBeCloseTo(1122 * 192_000)
    })

    it("H.264 targets never exceed ~90% of the source's own bitrate", () => {
        // 1080p at ~3.4 Mbps is already below CRF 23's ~6 Mbps.
        const source = video(450 * MB)
        expect(estimateBytes("MP4", source, probe1080)! / (450 * MB)).toBeGreaterThan(0.85)
        expect(estimateBytes("MP4", source, probe1080)! / (450 * MB)).toBeLessThan(0.97)
    })

    it("a high-bitrate phone video is capped by the CRF rate", () => {
        // 1080p at ~20 Mbps (iPhone-like): ~6 Mbps out.
        const source = video(2_800 * MB)
        const ratio = estimateBytes("MP4", source, probe1080)! / (2_800 * MB)
        expect(ratio).toBeGreaterThan(0.25)
        expect(ratio).toBeLessThan(0.4)
    })

    it("MP4, MOV and MKV share the H.264 recipe; WEBM is a bit smaller", () => {
        const source = video(450 * MB)
        const mp4 = estimateBytes("MP4", source, probe1080)
        expect(estimateBytes("MOV", source, probe1080)).toBe(mp4)
        expect(estimateBytes("MKV", source, probe1080)).toBe(mp4)
        expect(estimateBytes("WEBM", source, probe1080)!).toBeLessThan(mp4!)
    })

    it("GIF only counts the first 15 s at 12 fps and ≤480 px", () => {
        const gif = estimateBytes("GIF", video(450 * MB), probe1080)!
        expect(gif).toBeCloseTo(15 * 12 * 480 * 270 * 0.4)
    })

    it("images scale with pixels; AVIF is the smallest, PNG the largest", () => {
        const probe = { width: 4032, height: 3024 }
        const [jpg, png, webp, avif] = (["JPG", "PNG", "WEBP", "AVIF"] as const).map((t) =>
            estimateBytes(t, image(), probe),
        )
        expect(avif!).toBeLessThan(webp!)
        expect(webp!).toBeLessThan(jpg!)
        expect(jpg!).toBeLessThan(png!)
    })

    it("is null without a probe, so the UI shows a dash", () => {
        expect(estimateBytes("MP4", video(10 * MB), {})).toBeNull()
        expect(estimateBytes("JPG", image(), {})).toBeNull()
        expect(estimatesFor(["MP4", "MP3"], video(10 * MB), {})).toEqual({ MP4: "—", MP3: "—" })
    })
})

describe("formatEstimate", () => {
    it("prefixes ≈ and uses pt-BR units", () => {
        expect(formatEstimate(26.6 * MB)).toBe("≈ 26,6 MB")
        expect(formatEstimate(null)).toBe("—")
    })
})
