import { formatBytes, sizeDelta } from "@/lib/format"
import type { Compression, CompressionStatus } from "@/lib/types"

/** API status → Badge (design system §7). */
export const STATUS: Record<
    CompressionStatus,
    { label: string; variant: "default" | "secondary" | "outline" | "signal" | "destructive"; live?: boolean }
> = {
    PENDING_UPLOAD: { label: "Enviando", variant: "outline", live: true },
    QUEUED: { label: "Na fila", variant: "outline", live: true },
    PROCESSING: { label: "Comprimindo", variant: "signal", live: true },
    COMPLETED: { label: "Pronto", variant: "secondary" },
    FAILED: { label: "Falhou", variant: "destructive" },
    EXPIRED: { label: "Expirado", variant: "outline" },
}

export type HistoryFilter = "all" | "ready" | "running" | "failed"

export const FILTERS: { value: HistoryFilter; label: string; match: (status: CompressionStatus) => boolean }[] = [
    { value: "all", label: "Todos", match: () => true },
    { value: "ready", label: "Prontos", match: (status) => status === "COMPLETED" },
    {
        value: "running",
        label: "Em andamento",
        match: (status) => status === "PENDING_UPLOAD" || status === "QUEUED" || status === "PROCESSING",
    },
    { value: "failed", label: "Falhas", match: (status) => status === "FAILED" },
]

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
function measured(videos: Compression[]) {
    return videos.filter((video) => video.sourceSize !== null && video.outputSize !== null)
}

export function historyTotals(videos: Compression[]) {
    const done = measured(videos)
    const before = done.reduce((sum, video) => sum + Number(video.sourceSize), 0)
    const after = done.reduce((sum, video) => sum + Number(video.outputSize), 0)
    const ratios = done.map((video) => video.ratio).filter((ratio): ratio is number => ratio !== null)
    const mean = ratios.length ? sizeDelta(ratios.reduce((sum, ratio) => sum + ratio, 0) / ratios.length) : null
    return {
        count: videos.length,
        ready: videos.filter((video) => video.status === "COMPLETED").length,
        running: videos.filter((video) => FILTERS[2].match(video.status)).length,
        before: formatBytes(before),
        after: formatBytes(after),
        saved: formatBytes(Math.max(0, before - after)),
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
