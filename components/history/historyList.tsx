"use client"

import { formatBytes } from "@/lib/format"
import type { HistoryItem } from "@/lib/types"
import { cn } from "@/lib/utils"
import { formatWhen, operation, outputMedia, rowEnterStyle } from "./helpers"
import { FileTile, SavingBar, StatusBadge } from "./historyTable"
import { RowActions } from "./rowActions"
import { useHistoryActions } from "./useHistoryActions"

/** Mobile row of the history: name, operation, sizes · when, actions, then status + difference bar. */
function FileCard({ item, style }: { item: HistoryItem; style: React.CSSProperties }) {
    const actions = useHistoryActions(item)
    const sizes = [item.sourceSize, item.outputSize]
        .filter((size): size is string => size !== null)
        .map((size) => formatBytes(Number(size)))
        .join(" → ")
    const { tool, detail } = operation(item)
    return (
        <li className={cn("animate-fade p-4", item.status === "EXPIRED" && "text-muted-foreground")} style={style}>
            <div className="flex items-start gap-3">
                <FileTile media={outputMedia(item)} />
                <div className="min-w-0 flex-1">
                    <p className="truncate text-sm font-medium" title={item.filename}>
                        {item.filename}
                    </p>
                    <p className="label-mono mt-0.5 truncate">
                        {tool}
                        {detail && ` · ${detail}`}
                    </p>
                    <p className="mt-0.5 truncate font-mono text-2xs text-muted-foreground" suppressHydrationWarning>
                        {[sizes, formatWhen(item.completedAt ?? item.createdAt)].filter(Boolean).join(" · ")}
                    </p>
                </div>
                <div className="-mt-2.5 -mr-2.5">
                    <RowActions item={item} actions={actions} />
                </div>
            </div>
            <div className="mt-3 flex items-center gap-3">
                <StatusBadge item={item} />
                <SavingBar item={item} className="flex-1" />
            </div>
        </li>
    )
}

export function HistoryList({ items, firstLoad }: { items: HistoryItem[]; firstLoad: boolean }) {
    return (
        <ul className="divide-y">
            {items.map((item, index) => (
                <FileCard key={`${item.kind}-${item.id}`} item={item} style={rowEnterStyle(index, firstLoad)} />
            ))}
        </ul>
    )
}
