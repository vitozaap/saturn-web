import type { Metadata } from "next"
import { redirect } from "next/navigation"
import { Suspense } from "react"

import { AppMain } from "@/components/app-main"
import { Stat, StatGrid } from "@/components/tool/stat"
import { historyTotals } from "@/components/history/helpers"
import { HistoryHeader } from "@/components/history/historyHeader"
import { HISTORY_STATS_CLASS, HistorySkeleton } from "@/components/history/historySkeleton"
import { HistoryView } from "@/components/history/historyView"
import { listAllHistory } from "@/lib/api.server"
import { formatDelta } from "@/lib/format"
import { getSession } from "@/lib/sessionServer"
import { cn } from "@/lib/utils"

export const metadata: Metadata = { title: "Histórico", robots: { index: false, follow: false } }

/**
 * The slow part: streams in behind the skeleton once the API answers. The entrance
 * runs when this real content arrives (stats 0ms, toolbar 120ms, table 240ms, rows
 * from 450ms); the header above is shared with the skeleton and stays put.
 */
async function HistoryContent() {
    const items = await listAllHistory()
    const totals = historyTotals(items)
    const plural = (n: number, one: string, many: string) => `${n} ${n === 1 ? one : many}`

    return (
        <div className="flex flex-col gap-8">
            {items.length > 0 && (
                <StatGrid className={cn("animate-enter", HISTORY_STATS_CLASS)}>
                    <Stat
                        label="Arquivos"
                        value={String(totals.count)}
                        caption={`${plural(totals.compressions, "compressão", "compressões")} · ${plural(totals.conversions, "conversão", "conversões")}`}
                    />
                    <Stat label="Antes" value={totals.before} caption="soma dos originais" />
                    <Stat label="Depois" value={totals.after} caption="soma dos resultados" />
                    <Stat
                        label="Economizado"
                        value={totals.saved}
                        tone="signal"
                        caption={
                            totals.mean ? `nas compressões · ${formatDelta(totals.mean)} por vídeo` : "nas compressões"
                        }
                    />
                </StatGrid>
            )}

            <HistoryView items={items} />
        </div>
    )
}

export default async function History() {
    // Checked before streaming so anonymous visitors get a real redirect, not a skeleton flash.
    const session = await getSession()
    if (session.data === null || session.data?.user.isAnonymous) {
        redirect("/login")
    }

    return (
        <AppMain>
            <div className="flex flex-col gap-8 px-4 pt-8 pb-10 md:px-gutter md:pt-14 md:pb-section">
                <HistoryHeader />
                <Suspense fallback={<HistorySkeleton />}>
                    <HistoryContent />
                </Suspense>
            </div>
        </AppMain>
    )
}
