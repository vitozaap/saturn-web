import { AppMain } from "@/components/app-main"
import { HistoryHeader } from "@/components/history/historyHeader"
import { HistorySkeleton } from "@/components/history/historySkeleton"

/** Shown instantly on navigation (the route is dynamic) while the session and list load. */
export default function Loading() {
    return (
        <AppMain>
            <div className="flex flex-col gap-8 px-4 pt-8 pb-10 md:px-gutter md:pt-14 md:pb-section">
                <HistoryHeader />
                <HistorySkeleton />
            </div>
        </AppMain>
    )
}
