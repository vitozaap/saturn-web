"use client"

import { useState } from "react"
import { ChevronLeft, ChevronRight, Search } from "lucide-react"

import type { HistoryItem } from "@/lib/types"
import { Button } from "../ui/button"
import { Card } from "../ui/card"
import { Input } from "../ui/input"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "../ui/select"
import { Tabs, TabsCount, TabsList, TabsTrigger } from "../ui/tabs"
import { HistoryEmpty, HistoryNoMatch } from "./emptyState"
import { KIND_FILTERS, STATUS_FILTERS, type KindFilter, type StatusFilter } from "./helpers"
import { HistoryList } from "./historyList"
import { HistoryTable } from "./historyTable"

const PAGE_SIZE = 10
const MOBILE_STEP = 6

/** Page numbers with gaps: 1 2 3 … 6. */
function pageItems(page: number, pages: number): (number | "gap")[] {
    if (pages <= 5) return Array.from({ length: pages }, (_, index) => index + 1)
    const set = new Set([1, pages, page - 1, page, page + 1].filter((value) => value >= 1 && value <= pages))
    const sorted = [...set].sort((a, b) => a - b)
    return sorted.flatMap((value, index) => (index > 0 && value - sorted[index - 1] > 1 ? ["gap" as const, value] : [value]))
}

/**
 * Tool tabs (Todos / Compressões / Conversões), the "Status:" select, search
 * and paging all run on the list the server already loaded: no extra API calls.
 * Entrance (design system §8, "lista"): toolbar at 120ms, table at 240ms, after the stats.
 * Any filter, search or page change marks `interacted`: from then on only new rows fade in.
 */
export function HistoryView({ items }: { items: HistoryItem[] }) {
    const [kind, setKind] = useState<KindFilter>("all")
    const [status, setStatus] = useState<StatusFilter>("all")
    const [query, setQuery] = useState("")
    const [page, setPage] = useState(1)
    const [visible, setVisible] = useState(MOBILE_STEP)
    const [interacted, setInteracted] = useState(false)

    if (items.length === 0) return <HistoryEmpty className="animate-enter" />

    const matchKind = KIND_FILTERS.find((option) => option.value === kind)!.match
    const matchStatus = STATUS_FILTERS.find((option) => option.value === status)!.match
    const needle = query.trim().toLocaleLowerCase("pt-BR")
    const filtered = items.filter(
        (item) =>
            matchKind(item) &&
            matchStatus(item.status) &&
            (!needle || item.filename.toLocaleLowerCase("pt-BR").includes(needle))
    )
    const pages = Math.max(1, Math.ceil(filtered.length / PAGE_SIZE))
    const current = Math.min(page, pages)
    const pageRows = filtered.slice((current - 1) * PAGE_SIZE, current * PAGE_SIZE)
    const mobileRows = filtered.slice(0, visible)

    const reset = () => {
        setPage(1)
        setVisible(MOBILE_STEP)
        setInteracted(true)
    }
    const goTo = (next: number) => {
        setPage(next)
        setInteracted(true)
    }

    return (
        <div className="flex flex-col gap-4">
            <div className="flex animate-enter flex-col gap-3 [--enter-delay:120ms] md:flex-row md:items-center md:justify-between">
                <Tabs
                    value={kind}
                    onValueChange={(value) => {
                        setKind(value as KindFilter)
                        reset()
                    }}
                >
                    <TabsList aria-label="Filtrar por ferramenta">
                        {KIND_FILTERS.map((option) => (
                            <TabsTrigger key={option.value} value={option.value}>
                                {option.label}
                                <TabsCount>{items.filter(option.match).length}</TabsCount>
                            </TabsTrigger>
                        ))}
                    </TabsList>
                </Tabs>
                <div className="flex items-center gap-2">
                <Select
                    value={status}
                    onValueChange={(value) => {
                        setStatus(value as StatusFilter)
                        reset()
                    }}
                    items={STATUS_FILTERS.map(({ value, label }) => ({ value, label }))}
                >
                    <SelectTrigger aria-label="Filtrar por status" className="shrink-0">
                        <span className="text-muted-foreground">Status:</span>
                        <SelectValue />
                    </SelectTrigger>
                    <SelectContent align="end" alignItemWithTrigger={false}>
                        {STATUS_FILTERS.map((option) => (
                            <SelectItem key={option.value} value={option.value}>
                                {option.label}
                            </SelectItem>
                        ))}
                    </SelectContent>
                </Select>
                <label className="relative flex min-w-0 flex-1 items-center md:w-72 md:flex-none">
                    <span className="sr-only">Buscar pelo nome do arquivo</span>
                    <Search className="pointer-events-none absolute left-[11px] size-4 text-muted-foreground" />
                    <Input
                        type="search"
                        value={query}
                        onChange={(event) => {
                            setQuery(event.target.value)
                            reset()
                        }}
                        placeholder="Buscar pelo nome do arquivo"
                        className="pl-[34px]"
                    />
                </label>
                </div>
            </div>

            {filtered.length === 0 ? (
                <HistoryNoMatch
                    className="animate-fade [--fade-duration:200ms]"
                    onClear={() => {
                        setKind("all")
                        setStatus("all")
                        setQuery("")
                        reset()
                    }}
                />
            ) : (
                <>
                    <Card size="flush" className="hidden animate-enter [--enter-delay:240ms] md:block">
                        <HistoryTable items={pageRows} firstLoad={!interacted} />
                        <div className="flex items-center gap-4 border-t px-4 py-3">
                            <p className="label-mono">
                                Mostrando {pageRows.length} de {filtered.length}
                            </p>
                            {pages > 1 && (
                                <nav aria-label="Paginação" className="ml-auto flex items-center gap-1">
                                    <Button variant="ghost" size="sm" disabled={current === 1} onClick={() => goTo(current - 1)}>
                                        <ChevronLeft />
                                        Anterior
                                    </Button>
                                    {pageItems(current, pages).map((item, index) =>
                                        item === "gap" ? (
                                            <span key={`gap-${index}`} className="w-8 text-center font-mono text-xs text-muted-foreground">
                                                …
                                            </span>
                                        ) : (
                                            <Button
                                                key={item}
                                                variant={item === current ? "outline" : "ghost"}
                                                size="icon-sm"
                                                className="font-mono"
                                                aria-current={item === current ? "page" : undefined}
                                                onClick={() => goTo(item)}
                                            >
                                                {item}
                                            </Button>
                                        )
                                    )}
                                    <Button variant="ghost" size="sm" disabled={current === pages} onClick={() => goTo(current + 1)}>
                                        Próxima
                                        <ChevronRight />
                                    </Button>
                                </nav>
                            )}
                        </div>
                    </Card>

                    <Card size="flush" className="animate-enter [--enter-delay:240ms] md:hidden">
                        <HistoryList items={mobileRows} firstLoad={!interacted} />
                    </Card>
                    <div className="flex animate-enter items-center justify-between gap-3 [--enter-delay:240ms] md:hidden">
                        <p className="label-mono">
                            Mostrando {mobileRows.length} de {filtered.length}
                        </p>
                        {visible < filtered.length && (
                            <Button variant="outline" size="lg" onClick={() => {
                                    setVisible(visible + MOBILE_STEP)
                                    setInteracted(true)
                                }}>
                                Carregar mais
                            </Button>
                        )}
                    </div>
                </>
            )}
        </div>
    )
}
