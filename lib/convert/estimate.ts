import { formatBytes } from "@/lib/format"
import type { DetectedFile, MediaProbe } from "@/lib/media"
import type { MediaFormat } from "@/lib/types"

// Client-side output size estimate for C02 (P-16: start in the client; ask
// the API for one if real conversions miss by more than ~30%). Always shown
// with "≈"; null (shown as "—") when the browser could not probe the source.
//
// Mirrors worker/src/jobs/convert/recipes.ts. Audio is arithmetic on the
// recipe's bitrate and close to exact; video and images depend on content
// (CRF and lossy quality targets), so those are rough. Calibrate the
// constants below against real conversions (docs/plano-conversor.md §6.3).

const kbps = (value: number) => (value * 1000) / 8 // → bytes per second

/** Audio bitrates of the recipes, in bytes per second. */
const AUDIO_BYTES_PER_SECOND: Partial<Record<MediaFormat, number>> = {
    MP3: kbps(190), // libmp3lame -q:a 2 (VBR ~190 kbps)
    M4A: kbps(192), // aac -b:a 192k
    WAV: kbps(1536), // pcm_s16le, 48 kHz stereo (the usual video audio)
}

/** Audio that rides along a converted video: AAC 160k (H.264 targets), Opus 128k (WEBM). */
const H264_AUDIO = kbps(160)
const OPUS_AUDIO = kbps(128)

/**
 * x264 CRF 23 "faster" lands around 0.1 bits per pixel per frame on ordinary
 * footage (≈6 Mbps for 1080p30). It never adds detail the source lacks, so a
 * source already below that keeps ~90% of its own bitrate.
 */
const H264_BITS_PER_PIXEL = 0.1
const ASSUMED_FPS = 30
const REENCODE_KEEP = 0.9
/** VP9 CRF 33 "realtime" vs x264 CRF 23: about the same size (the worker trades size for speed). */
const VP9_VS_H264 = 0.9

/** GIF: 12 fps, ≤480 px wide, first 15 s; palette + LZW ≈ 0.4 byte per pixel per frame on real footage. */
const GIF_FPS = 12
const GIF_MAX_WIDTH = 480
const GIF_MAX_SECONDS = 15
const GIF_BYTES_PER_PIXEL = 0.4

/** Still images, bytes per pixel on photos at the recipes' settings. */
const IMAGE_BYTES_PER_PIXEL: Partial<Record<MediaFormat, number>> = {
    JPG: 0.3, // mjpeg -q:v 2
    PNG: 1.6, // lossless; screenshots come out far smaller
    WEBP: 0.12, // libwebp -quality 85
    AVIF: 0.015, // libaom CRF 30 (173 KB on a 12 MP photo, per the worker)
}

export function estimateBytes(target: MediaFormat, source: DetectedFile, probe: MediaProbe): number | null {
    const { width, height, durationSeconds } = probe

    if (source.kind === "IMAGE") {
        const perPixel = IMAGE_BYTES_PER_PIXEL[target]
        if (!perPixel || !width || !height) return null
        return width * height * perPixel
    }

    if (!durationSeconds) return null

    const audio = AUDIO_BYTES_PER_SECOND[target]
    if (audio) return durationSeconds * audio

    if (target === "GIF") {
        if (!width || !height) return null
        const gifWidth = Math.min(GIF_MAX_WIDTH, width)
        const gifHeight = (height * gifWidth) / width
        const frames = Math.min(durationSeconds, GIF_MAX_SECONDS) * GIF_FPS
        return frames * gifWidth * gifHeight * GIF_BYTES_PER_PIXEL
    }

    // MP4 / MOV / MKV (H.264 + AAC) and WEBM (VP9 + Opus).
    const sourceVideoRate = (source.file.size / durationSeconds) * REENCODE_KEEP
    const crfRate = width && height ? (width * height * ASSUMED_FPS * H264_BITS_PER_PIXEL) / 8 : Infinity
    const h264Rate = Math.min(sourceVideoRate, crfRate)
    return target === "WEBM"
        ? durationSeconds * (h264Rate * VP9_VS_H264 + OPUS_AUDIO)
        : durationSeconds * (h264Rate + H264_AUDIO)
}

/** "≈ 420 MB", or "—" when there is nothing to estimate from. */
export function formatEstimate(bytes: number | null): string {
    return bytes == null ? "—" : `≈ ${formatBytes(bytes)}`
}

export function estimatesFor(
    targets: MediaFormat[],
    source: DetectedFile,
    probe: MediaProbe,
): Partial<Record<MediaFormat, string>> {
    return Object.fromEntries(targets.map((target) => [target, formatEstimate(estimateBytes(target, source, probe))]))
}
