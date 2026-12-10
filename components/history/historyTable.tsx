"use client"

import { Film, Image as ImageIcon, Music } from "lucide-react"

import { formatBytes, formatDelta, sizeDelta } from "@/lib/format"
import type { HistoryItem } from "@/lib/types"
import { cn } from "@/lib/utils"
import { Badge, BadgeDot } from "../ui/badge"
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "../ui/table"
import { formatWhen, itemRatio, operation, outputMedia, rowEnterStyle, statusBadge, type OutputMedia } from "./helpers"
import { RowActions } from "./rowActions"
import { useHistoryActions } from "./useHistoryActions"

export function StatusBadge({ item }: { item: HistoryItem }) {
    const { label, variant, live } = statusBadge(item.status, item.kind)
    return (
        <Badge variant={variant}>
            {live && <BadgeDot />}
            {label}
        </Badge>
    )
}

/**
 * Final size against the original, as a thin bar, plus the difference in mono.
 * A conversion can grow (a GIF, a WAV): the bar fills up and the number reads "+12%".
 */
export function SavingBar({ item, className }: { item: HistoryItem; className?: string }) {
    const ratio = itemRatio(item)
    const delta = sizeDelta(ratio)
    return (
        <div className={cn("flex items-center gap-3", className)}>
            <span className="block h-1 min-w-16 flex-1 overflow-hidden rounded-full bg-muted">
                {ratio !== null && (
                    <span
                        className={cn("block h-full rounded-full", item.status === "EXPIRED" ? "bg-input" : "bg-foreground")}
                        style={{ width: `${Math.min(100, ratio * 100)}%` }}
                    />
                )}
            </span>
            <span className="w-11 shrink-0 text-right font-mono text-xs tabular-nums">{delta ? formatDelta(delta) : "–"}</span>
        </div>
    )
}

const MEDIA_ICON: Record<OutputMedia, typeof Film> = { video: Film, image: ImageIcon, audio: Music }

export function FileTile({ media = "video" }: { media?: OutputMedia }) {
    const Icon = MEDIA_ICON[media]
    return (
        <span className="grid size-9 shrink-0 place-items-center rounded-md bg-muted text-muted-foreground">
            <Icon className="size-4" />
        </span>
    )
}

/** "Compressão" over "MID", or "Conversão" over "MOV → MP4". */
export function Operation({ item }: { item: HistoryItem }) {
    const { tool, detail } = operation(item)
    return (
        <div className="flex min-w-0 flex-col gap-[3px]">
            <span className="text-[13px]">{tool}</span>
            {detail && <span className="label-mono whitespace-nowrap">{detail}</span>}
        </div>
    )
}

function HistoryRow({ item, style }: { item: HistoryItem; style: React.CSSProperties }) {
    const actions = useHistoryActions(item)
    const expired = item.status === "EXPIRED"
    return (
        <TableRow className={cn("animate-fade", expired && "text-muted-foreground")} style={style}>
            <TableCell className="max-w-0 w-full">
                <div className="flex items-center gap-3">
                    <FileTile media={outputMedia(item)} />
                    <div className="min-w-0">
                        <p className="truncate text-sm font-medium" title={item.filename}>
                            {item.filename}
                        </p>
                        <p className="truncate font-mono text-2xs text-muted-foreground">{item.contentType}</p>
                    </div>
                </div>
            </TableCell>
            <TableCell>
                <Operation item={item} />
            </TableCell>
            <TableCell>
                <StatusBadge item={item} />
            </TableCell>
            <TableCell className="text-right font-mono text-xs tabular-nums">
                {item.sourceSize ? formatBytes(Number(item.sourceSize)) : "–"}
            </TableCell>
            <TableCell className="text-right font-mono text-xs tabular-nums">
                {item.outputSize ? formatBytes(Number(item.outputSize)) : "–"}
            </TableCell>
            <TableCell className="w-40">
                <SavingBar item={item} />
            </TableCell>
            <TableCell className="text-sm whitespace-nowrap text-muted-foreground" suppressHydrationWarning>
                {formatWhen(item.completedAt ?? item.createdAt)}
            </TableCell>
            <TableCell className="w-24 pr-3">
                <RowActions item={item} actions={actions} />
            </TableCell>
        </TableRow>
    )
}

export function HistoryTable({ items, firstLoad }: { items: HistoryItem[]; firstLoad: boolean }) {
    return (
        <Table>
            <TableHeader>
                <TableRow className="hover:bg-transparent">
                    <TableHead>Arquivo</TableHead>
                    <TableHead>Operação</TableHead>
                    <TableHead>Status</TableHead>
                    <TableHead className="text-right">Original</TableHead>
                    <TableHead className="text-right">Final</TableHead>
                    <TableHead>Diferença</TableHead>
                    <TableHead>Data</TableHead>
                    <TableHead>
                        <span className="sr-only">Ações</span>
                    </TableHead>
                </TableRow>
            </TableHeader>
            <TableBody>
                {items.map((item, index) => (
                    <HistoryRow key={`${item.kind}-${item.id}`} item={item} style={rowEnterStyle(index, firstLoad)} />
                ))}
            </TableBody>
        </Table>
    )
}
