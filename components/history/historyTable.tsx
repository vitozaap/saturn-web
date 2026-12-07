"use client"

import { Film } from "lucide-react"

import { formatBytes, formatDelta, sizeDelta } from "@/lib/format"
import type { Compression } from "@/lib/types"
import { cn } from "@/lib/utils"
import { Badge, BadgeDot } from "../ui/badge"
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "../ui/table"
import { formatWhen, rowEnterStyle, STATUS } from "./helpers"
import { RowActions } from "./rowActions"
import { useCompressionActions } from "./useCompressionActions"

export function StatusBadge({ status }: { status: Compression["status"] }) {
    const { label, variant, live } = STATUS[status]
    return (
        <Badge variant={variant}>
            {live && <BadgeDot />}
            {label}
        </Badge>
    )
}

/** Final size against the original, as a thin bar, plus the saving in mono. */
export function SavingBar({ comp, className }: { comp: Compression; className?: string }) {
    const delta = sizeDelta(comp.ratio)
    return (
        <div className={cn("flex items-center gap-3", className)}>
            <span className="block h-1 min-w-16 flex-1 overflow-hidden rounded-full bg-muted">
                {comp.ratio !== null && (
                    <span
                        className={cn("block h-full rounded-full", comp.status === "EXPIRED" ? "bg-input" : "bg-foreground")}
                        style={{ width: `${Math.min(100, comp.ratio * 100)}%` }}
                    />
                )}
            </span>
            <span className="w-11 shrink-0 text-right font-mono text-xs tabular-nums">{delta ? formatDelta(delta) : "–"}</span>
        </div>
    )
}

export function FileTile() {
    return (
        <span className="grid size-9 shrink-0 place-items-center rounded-md bg-muted text-muted-foreground">
            <Film className="size-4" />
        </span>
    )
}

function HistoryRow({ comp, style }: { comp: Compression; style: React.CSSProperties }) {
    const actions = useCompressionActions(comp)
    const expired = comp.status === "EXPIRED"
    return (
        <TableRow className={cn("animate-fade", expired && "text-muted-foreground")} style={style}>
            <TableCell className="max-w-0 w-full">
                <div className="flex items-center gap-3">
                    <FileTile />
                    <div className="min-w-0">
                        <p className="truncate text-sm font-medium" title={comp.filename}>
                            {comp.filename}
                        </p>
                        <p className="truncate font-mono text-2xs text-muted-foreground">{comp.contentType}</p>
                    </div>
                </div>
            </TableCell>
            <TableCell>
                <StatusBadge status={comp.status} />
            </TableCell>
            <TableCell className="text-right font-mono text-xs tabular-nums">
                {comp.sourceSize ? formatBytes(Number(comp.sourceSize)) : "–"}
            </TableCell>
            <TableCell className="text-right font-mono text-xs tabular-nums">
                {comp.outputSize ? formatBytes(Number(comp.outputSize)) : "–"}
            </TableCell>
            <TableCell className="w-48">
                <SavingBar comp={comp} />
            </TableCell>
            <TableCell className="text-sm text-muted-foreground" suppressHydrationWarning>
                {formatWhen(comp.completedAt ?? comp.createdAt)}
            </TableCell>
            <TableCell className="w-24 pr-3">
                <RowActions comp={comp} actions={actions} />
            </TableCell>
        </TableRow>
    )
}

export function HistoryTable({ compressions, firstLoad }: { compressions: Compression[]; firstLoad: boolean }) {
    return (
        <Table>
            <TableHeader>
                <TableRow className="hover:bg-transparent">
                    <TableHead>Arquivo</TableHead>
                    <TableHead>Status</TableHead>
                    <TableHead className="text-right">Original</TableHead>
                    <TableHead className="text-right">Final</TableHead>
                    <TableHead>Economia</TableHead>
                    <TableHead>Data</TableHead>
                    <TableHead>
                        <span className="sr-only">Ações</span>
                    </TableHead>
                </TableRow>
            </TableHeader>
            <TableBody>
                {compressions.map((comp, index) => (
                    <HistoryRow key={comp.id} comp={comp} style={rowEnterStyle(index, firstLoad)} />
                ))}
            </TableBody>
        </Table>
    )
}
