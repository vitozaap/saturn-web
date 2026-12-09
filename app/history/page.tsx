import type { Metadata } from "next"
import { redirect } from "next/navigation"
import { Suspense } from "react"

import { AppMain } from "@/components/app-main"
import { Stat, StatGrid } from "@/components/compress/stat"
import { historyTotals } from "@/components/history/helpers"
import { HistoryHeader } from "@/components/history/historyHeader"
import { HISTORY_STATS_CLASS, HistorySkeleton } from "@/components/history/historySkeleton"
import { HistoryView } from "@/components/history/historyView"
import { listCompressions } from "@/lib/api.server"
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
    const compressions = await listCompressions()
    const totals = historyTotals(compressions)

    return (
        <div className="flex flex-col gap-8">
            {compressions.length > 0 && (
                <StatGrid className={cn("animate-enter", HISTORY_STATS_CLASS)}>
                    <Stat
                        label="Vídeos"
                        value={String(totals.count)}
                        caption={`${totals.ready} prontos · ${totals.running} em andamento`}
                    />
                    <Stat label="Antes" value={totals.before} caption="soma dos originais" />
                    <Stat label="Depois" value={totals.after} caption="soma dos comprimidos" />
                    <Stat
                        label="Economizado"
                        value={totals.saved}
                        tone="signal"
                        caption={totals.mean ? `média de ${formatDelta(totals.mean)} por vídeo` : undefined}
                    />
                </StatGrid>
            )}

            <HistoryView compressions={compressions} />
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
