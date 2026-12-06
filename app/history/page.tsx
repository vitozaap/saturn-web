import type { Metadata } from "next"
import { redirect } from "next/navigation"

import { AppMain } from "@/components/app-main"
import { Stat, StatGrid } from "@/components/compress/stat"
import { historyTotals } from "@/components/history/helpers"
import { HistoryView } from "@/components/history/historyView"
import { Entrance } from "@/components/motion/entrance"
import { listCompressions } from "@/lib/api.server"
import { formatDelta } from "@/lib/format"
import { getSession } from "@/lib/sessionServer"

export const metadata: Metadata = { title: "Histórico" }

export default async function History() {
    const session = await getSession()
    if (session.data === null || session.data?.user.isAnonymous) {
        redirect("/login")
    }
    const compressions = await listCompressions()
    const totals = historyTotals(compressions)

    return (
        <AppMain>
            <Entrance className="flex flex-col gap-8 px-4 pt-8 pb-10 md:px-gutter md:pt-14 md:pb-section">
                <div>
                    <p className="label-mono">Sua conta</p>
                    <h1 className="mt-3 text-3xl font-semibold tracking-display">Histórico</h1>
                    <p className="mt-2 text-sm text-pretty text-muted-foreground">
                        Todos os vídeos que você comprimiu, do mais recente ao mais antigo. Cada arquivo fica disponível por
                        24h.
                    </p>
                </div>

                {compressions.length > 0 && (
                    <StatGrid className="grid-cols-2 rounded-lg md:grid-cols-4 max-md:[&>*:nth-child(3)]:border-l-0 max-md:[&>*:nth-child(n+3)]:border-t">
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
            </Entrance>
        </AppMain>
    )
}
