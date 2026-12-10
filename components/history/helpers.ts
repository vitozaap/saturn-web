import { FORMAT_KIND } from "@/lib/convert/formats"
import { formatBytes, sizeDelta } from "@/lib/format"
import type { HistoryItem, HistoryKind, JobStatus } from "@/lib/types"

type BadgeVariant = "default" | "secondary" | "outline" | "signal" | "destructive"

/** API status → Badge (design system §7). "Comprimindo" / "Convertendo" follows the tool. */
export function statusBadge(status: JobStatus, kind: HistoryKind): { label: string; variant: BadgeVariant; live?: boolean } {
    switch (status) {
        case "PENDING_UPLOAD":
            return { label: "Enviando", variant: "outline", live: true }
        case "QUEUED":
            return { label: "Na fila", variant: "outline", live: true }
        case "PROCESSING":
            return { label: kind === "CONVERSION" ? "Convertendo" : "Comprimindo", variant: "signal", live: true }
        case "COMPLETED":
            return { label: "Pronto", variant: "secondary" }
        case "FAILED":
            return { label: "Falhou", variant: "destructive" }
        case "EXPIRED":
            return { label: "Expirado", variant: "outline" }
    }
}

const RUNNING: JobStatus[] = ["PENDING_UPLOAD", "QUEUED", "PROCESSING"]

export function isRunning(status: JobStatus) {
    return RUNNING.includes(status)
}

/** Tabs: which tool (frame k0AdW3hwCA). */
export type KindFilter = "all" | "compression" | "conversion"

export const KIND_FILTERS: { value: KindFilter; label: string; match: (item: HistoryItem) => boolean }[] = [
    { value: "all", label: "Todos", match: () => true },
    { value: "compression", label: "Compressões", match: (item) => item.kind === "COMPRESSION" },
    { value: "conversion", label: "Conversões", match: (item) => item.kind === "CONVERSION" },
]

/** The "Status:" select. */
export type StatusFilter = "all" | "ready" | "running" | "failed"

export const STATUS_FILTERS: { value: StatusFilter; label: string; match: (status: JobStatus) => boolean }[] = [
    { value: "all", label: "Todos", match: () => true },
    { value: "ready", label: "Prontos", match: (status) => status === "COMPLETED" },
    { value: "running", label: "Em andamento", match: isRunning },
    { value: "failed", label: "Falhas", match: (status) => status === "FAILED" },
]

/** Output / source. The API derives it for compressions only; conversions get the same math. */
export function itemRatio(item: HistoryItem): number | null {
    if (item.ratio !== null) return item.ratio
    if (item.sourceSize === null || item.outputSize === null) return null
    const source = Number(item.sourceSize)
    return source > 0 ? Number(item.outputSize) / source : null
}

export type OutputMedia = "video" | "image" | "audio"

/** The file tile's icon: what came out. A GIF reads as an image. */
export function outputMedia(item: HistoryItem): OutputMedia {
    if (item.kind === "COMPRESSION" || !item.targetFormat) return "video"
    if (item.targetFormat === "GIF") return "image"
    const kind = FORMAT_KIND[item.targetFormat]
    return kind === "AUDIO" ? "audio" : kind === "IMAGE" ? "image" : "video"
}

/** "Compressão · MID" / "Conversão · MOV → MP4": the history names the job with a noun, never the verb. */
export function operation(item: HistoryItem): { tool: string; detail: string } {
    if (item.kind === "CONVERSION") {
        return { tool: "Conversão", detail: `${item.sourceFormat ?? "?"} → ${item.targetFormat ?? "?"}` }
    }
    return { tool: "Compressão", detail: item.preset ?? "" }
}

const time = new Intl.DateTimeFormat("pt-BR", { hour: "2-digit", minute: "2-digit" })
const day = new Intl.DateTimeFormat("pt-BR", { day: "numeric", month: "short" })

/** "Agora", "Hoje, 14:32", "Ontem, 18:47", "28 nov". */
export function formatWhen(iso: string | null, now = new Date()) {
    if (!iso) return "—"
    const date = new Date(iso)
    if (now.getTime() - date.getTime() < 60_000) return "Agora"
    const startOfToday = new Date(now.getFullYear(), now.getMonth(), now.getDate()).getTime()
    if (date.getTime() >= startOfToday) return `Hoje, ${time.format(date)}`
    if (date.getTime() >= startOfToday - 86_400_000) return `Ontem, ${time.format(date)}`
    return day.format(date).replace(" de ", " ").replace(".", "")
}

/** Rows that have both sizes: the ones that went through the worker. */
function measured(items: HistoryItem[]) {
    return items.filter((item) => item.sourceSize !== null && item.outputSize !== null)
}

const sum = (items: HistoryItem[], field: "sourceSize" | "outputSize") =>
    items.reduce((total, item) => total + Number(item[field]), 0)

/**
 * The stats row (frame k0AdW3hwCA): files by tool, sizes before/after over
 * everything, and the saving over compressions only — a conversion is not
 * meant to save space (a GIF or a WAV can grow).
 */
export function historyTotals(items: HistoryItem[]) {
    const done = measured(items)
    const compressed = done.filter((item) => item.kind === "COMPRESSION")
    const ratios = compressed.map(itemRatio).filter((ratio): ratio is number => ratio !== null)
    const mean = ratios.length ? sizeDelta(ratios.reduce((total, ratio) => total + ratio, 0) / ratios.length) : null
    return {
        count: items.length,
        compressions: items.filter((item) => item.kind === "COMPRESSION").length,
        conversions: items.filter((item) => item.kind === "CONVERSION").length,
        before: formatBytes(sum(done, "sourceSize")),
        after: formatBytes(sum(done, "outputSize")),
        saved: formatBytes(Math.max(0, sum(compressed, "sourceSize") - sum(compressed, "outputSize"))),
        mean,
    }
}

/**
 * Row entrance (design system §8, "lista"). First load: fade 300ms from 450ms,
 * +50ms per row, the 6th row on all together. After a filter, search or page
 * change: only the new rows fade, 200ms, no sequence.
 */
export function rowEnterStyle(index: number, firstLoad: boolean): React.CSSProperties {
    const vars: Record<`--${string}`, string> = firstLoad
        ? { "--enter-delay": `${450 + 50 * Math.min(index, 5)}ms` }
        : { "--fade-duration": "200ms" }
    return vars as React.CSSProperties
}
