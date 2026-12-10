import { StatGrid } from "@/components/tool/stat"
import { Card } from "../ui/card"
import { Skeleton } from "../ui/skeleton"
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "../ui/table"

const TABLE_ROWS = 6
const LIST_ROWS = 4

/** Same classes as the stats on the page, so the swap doesn't shift the layout. */
export const HISTORY_STATS_CLASS =
    "grid-cols-2 rounded-lg md:grid-cols-4 max-md:[&>*:nth-child(3)]:border-l-0 max-md:[&>*:nth-child(n+3)]:border-t"

function StatSkeleton() {
    return (
        <div className="min-w-0 p-4 md:px-6 md:py-5">
            <Skeleton className="h-3 w-16" />
            <Skeleton className="mt-2.5 h-7 w-24" />
            <Skeleton className="mt-2 h-3 w-28 max-w-full" />
        </div>
    )
}

function FileTileSkeleton() {
    return <Skeleton className="size-9 shrink-0" />
}

function TableSkeleton() {
    return (
        <Card size="flush" className="hidden md:block">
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
                    {Array.from({ length: TABLE_ROWS }, (_, index) => (
                        <TableRow key={index} className="hover:bg-transparent">
                            <TableCell className="max-w-0 w-full">
                                <div className="flex items-center gap-3">
                                    <FileTileSkeleton />
                                    <div className="flex min-w-0 flex-1 flex-col gap-1.5">
                                        <Skeleton className="h-3.5 w-2/5" />
                                        <Skeleton className="h-2.5 w-16" />
                                    </div>
                                </div>
                            </TableCell>
                            <TableCell>
                                <div className="flex flex-col gap-1.5">
                                    <Skeleton className="h-3 w-20" />
                                    <Skeleton className="h-2.5 w-14" />
                                </div>
                            </TableCell>
                            <TableCell>
                                <Skeleton className="h-[22px] w-16 rounded-sm" />
                            </TableCell>
                            <TableCell>
                                <Skeleton className="ml-auto h-3 w-14" />
                            </TableCell>
                            <TableCell>
                                <Skeleton className="ml-auto h-3 w-14" />
                            </TableCell>
                            <TableCell className="w-48">
                                <div className="flex items-center gap-3">
                                    <Skeleton className="h-1 min-w-16 flex-1 rounded-full" />
                                    <Skeleton className="h-3 w-11" />
                                </div>
                            </TableCell>
                            <TableCell>
                                <Skeleton className="h-3.5 w-20" />
                            </TableCell>
                            <TableCell className="w-24 pr-3">
                                <Skeleton className="ml-auto size-8" />
                            </TableCell>
                        </TableRow>
                    ))}
                </TableBody>
            </Table>
            <div className="flex h-[57px] items-center border-t px-4">
                <Skeleton className="h-3 w-32" />
            </div>
        </Card>
    )
}

function ListSkeleton() {
    return (
        <Card size="flush" className="md:hidden">
            <ul className="divide-y">
                {Array.from({ length: LIST_ROWS }, (_, index) => (
                    <li key={index} className="p-4">
                        <div className="flex items-start gap-3">
                            <FileTileSkeleton />
                            <div className="flex min-w-0 flex-1 flex-col gap-1.5 pt-0.5">
                                <Skeleton className="h-3.5 w-3/5" />
                                <Skeleton className="h-2.5 w-2/5" />
                            </div>
                        </div>
                        <div className="mt-3 flex items-center gap-3">
                            <Skeleton className="h-[22px] w-16 rounded-sm" />
                            <Skeleton className="h-1 flex-1 rounded-full" />
                            <Skeleton className="h-3 w-11" />
                        </div>
                    </li>
                ))}
            </ul>
        </Card>
    )
}

/**
 * Placeholder for the stats, toolbar and rows while the history list streams in.
 * It only shows up if the answer takes longer than 200ms, so a fast response
 * never flashes it.
 */
export function HistorySkeleton() {
    return (
        <div
            role="status"
            aria-busy="true"
            className="flex animate-fade flex-col gap-8 [--enter-delay:200ms] [--fade-duration:200ms]"
        >
            <span className="sr-only">Carregando histórico…</span>
            <div aria-hidden="true" className="contents">
                <StatGrid className={HISTORY_STATS_CLASS}>
                    {Array.from({ length: 4 }, (_, index) => (
                        <StatSkeleton key={index} />
                    ))}
                </StatGrid>

                <div className="flex flex-col gap-4">
                    <div className="flex flex-col gap-3 md:flex-row md:items-center md:justify-between">
                        <Skeleton className="h-9 w-full max-w-96" />
                        <Skeleton className="h-9 w-full md:w-80" />
                    </div>
                    <TableSkeleton />
                    <ListSkeleton />
                </div>
            </div>
        </div>
    )
}
