import type { ConversionFormat, MediaFormat, MediaKind } from "@/lib/types"

// Helpers over the format matrix from GET /converter/formats. The matrix
// itself (what converts to what) is never hard-coded here: it always comes
// from the API. What lives here is presentation: families, order, slugs.

/** Every format's kind, as the worker sees it. GIF goes through the video pipeline. */
export const FORMAT_KIND: Record<MediaFormat, MediaKind> = {
    MP4: "VIDEO",
    MOV: "VIDEO",
    WEBM: "VIDEO",
    MKV: "VIDEO",
    AVI: "VIDEO",
    GIF: "VIDEO",
    JPG: "IMAGE",
    PNG: "IMAGE",
    WEBP: "IMAGE",
    HEIC: "IMAGE",
    AVIF: "IMAGE",
    MP3: "AUDIO",
    M4A: "AUDIO",
    WAV: "AUDIO",
}

export const MEDIA_FORMATS = Object.keys(FORMAT_KIND) as MediaFormat[]

export function isMediaFormat(value: string): value is MediaFormat {
    return value in FORMAT_KIND
}

export type TargetFamily = "video" | "animation-audio" | "image"

/** How C02 groups destinations, in display order. */
const FAMILIES: { family: TargetFamily; label: string; formats: MediaFormat[] }[] = [
    { family: "video", label: "Vídeo", formats: ["MP4", "WEBM", "MOV", "MKV"] },
    { family: "animation-audio", label: "Animação e áudio", formats: ["GIF", "MP3", "M4A", "WAV"] },
    { family: "image", label: "Imagem", formats: ["JPG", "PNG", "WEBP", "AVIF"] },
]

export type TargetGroup = { family: TargetFamily; label: string; formats: MediaFormat[] }

export function sourceInfo(matrix: ConversionFormat[], source: MediaFormat): ConversionFormat | undefined {
    return matrix.find((entry) => entry.format === source)
}

/** Allowed destinations for a source format; empty when the format is not a source. Never includes the source itself. */
export function targetsFor(matrix: ConversionFormat[], source: MediaFormat): MediaFormat[] {
    return (sourceInfo(matrix, source)?.targets ?? []).filter((target) => target !== source)
}

/** Splits destinations into C02's families, in family order; empty families are dropped. */
export function groupTargets(targets: MediaFormat[]): TargetGroup[] {
    return FAMILIES.map(({ family, label, formats }) => ({
        family,
        label,
        formats: formats.filter((format) => targets.includes(format)),
    })).filter((group) => group.formats.length > 0)
}

/** The "Ideal" destination per source kind (D-11): MP4 for video, JPG for image. */
export function recommendedTarget(kind: Exclude<MediaKind, "AUDIO">): MediaFormat {
    return kind === "VIDEO" ? "MP4" : "JPG"
}

export type FormatPairValue = { from: MediaFormat; to: MediaFormat }

/** MOV + MP4 → "mov-para-mp4", the /converter/[par] slug. */
export function pairSlug(from: MediaFormat, to: MediaFormat): string {
    return `${from}-para-${to}`.toLowerCase()
}

/** "mov-para-mp4" → { from: "MOV", to: "MP4" }; null for anything else. Does not check the matrix. */
export function parsePairSlug(slug: string): FormatPairValue | null {
    const match = /^([a-z0-9]+)-para-([a-z0-9]+)$/.exec(slug)
    if (!match) return null
    const from = match[1].toUpperCase()
    const to = match[2].toUpperCase()
    if (!isMediaFormat(from) || !isMediaFormat(to) || from === to) return null
    return { from, to }
}

/**
 * Pre-selected destination on C02: the [par] page's target when it matches the
 * detected source and is allowed; else the recommended one (MP4/JPG) when
 * allowed; else the first allowed target. Null when nothing is allowed.
 */
export function defaultTarget(
    matrix: ConversionFormat[],
    source: MediaFormat,
    pair?: FormatPairValue | null,
): MediaFormat | null {
    const info = sourceInfo(matrix, source)
    const targets = targetsFor(matrix, source)
    if (!info || targets.length === 0) return null
    if (pair && pair.from === source && targets.includes(pair.to)) return pair.to
    const recommended = recommendedTarget(info.kind)
    if (targets.includes(recommended)) return recommended
    return targets[0]
}
