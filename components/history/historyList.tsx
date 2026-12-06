"use client"

import { formatBytes } from "@/lib/format"
import type { Compression } from "@/lib/types"
import { cn } from "@/lib/utils"
import { formatWhen } from "./helpers"
import { FileTile, SavingBar, StatusBadge } from "./historyTable"
import { RowActions } from "./rowActions"
import { useCompressionActions } from "./useCompressionActions"

/** Mobile row of the history: name, mono meta, actions, then status + saving bar. */
function FileCard({ comp }: { comp: Compression }) {
    const actions = useCompressionActions(comp)
    const sizes = [comp.sourceSize, comp.outputSize]
        .filter((size): size is string => size !== null)
        .map((size) => formatBytes(Number(size)))
        .join(" → ")
    return (
        <li className={cn("p-4", comp.status === "EXPIRED" && "text-muted-foreground")}>
            <div className="flex items-start gap-3">
                <FileTile />
                <div className="min-w-0 flex-1">
                    <p className="truncate text-sm font-medium" title={comp.filename}>
                        {comp.filename}
                    </p>
                    <p className="truncate font-mono text-2xs text-muted-foreground" suppressHydrationWarning>
                        {[sizes, formatWhen(comp.completedAt ?? comp.createdAt)].filter(Boolean).join(" · ")}
                    </p>
                </div>
                <div className="-mt-2.5 -mr-2.5">
                    <RowActions comp={comp} actions={actions} />
                </div>
            </div>
            <div className="mt-3 flex items-center gap-3">
                <StatusBadge status={comp.status} />
                <SavingBar comp={comp} className="flex-1" />
            </div>
        </li>
    )
}

export function HistoryList({ compressions }: { compressions: Compression[] }) {
    return (
        <ul className="divide-y">
            {compressions.map((comp) => (
                <FileCard key={comp.id} comp={comp} />
            ))}
        </ul>
    )
}
