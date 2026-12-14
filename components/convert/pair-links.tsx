import Link from "next/link"
import { ArrowRight } from "lucide-react"

import { pairSlug, type FormatPairValue } from "@/lib/convert/formats"
import type { PairPage } from "@/lib/convert/pair-pages"

/**
 * "Conversões": links to the curated /converter/[par] pages, rendered on the
 * server so crawlers and people reach them from /converter and from each other.
 * On a pair page the current pair is left out and the ones sharing a format
 * with it come first.
 */
export function PairLinks({ pairs, current }: { pairs: PairPage[]; current?: FormatPairValue }) {
    const others = current
        ? pairs
              .filter((pair) => pairSlug(pair.from, pair.to) !== pairSlug(current.from, current.to))
              .sort((a, b) => Number(related(b, current)) - Number(related(a, current)))
        : pairs
    if (others.length === 0) return null

    return (
        <section
            aria-labelledby="conversoes"
            className="grid gap-6 border-t px-4 pt-10 pb-12 md:px-gutter md:pt-14 md:pb-[72px] @4xl:grid-cols-[minmax(0,1fr)_minmax(0,2fr)] @4xl:gap-14"
        >
            <div>
                <p className="label-mono">Conversões</p>
                <h2 id="conversoes" className="mt-3 text-xl font-semibold tracking-[-0.03em] text-balance md:text-3xl">
                    {current ? "Outras conversões." : "As mais usadas."}
                </h2>
            </div>
            <ul className="grid grid-cols-2 gap-3 md:grid-cols-3">
                {others.map(({ from, to }) => (
                    <li key={pairSlug(from, to)}>
                        <Link
                            href={`/converter/${pairSlug(from, to)}`}
                            className="group flex h-full items-center justify-between gap-3 rounded-lg border bg-card px-4 py-3.5 text-sm font-medium text-card-foreground outline-none transition-[border-color] duration-150 ease-out hover:border-foreground focus-visible:ring-3 focus-visible:ring-ring/45"
                        >
                            <span>
                                <span className="sr-only">Converter </span>
                                <span className="font-mono">{from}</span> para <span className="font-mono">{to}</span>
                            </span>
                            <ArrowRight
                                aria-hidden="true"
                                className="size-4 shrink-0 text-muted-foreground transition-transform duration-150 ease-out group-hover:translate-x-0.5 group-hover:text-foreground"
                            />
                        </Link>
                    </li>
                ))}
            </ul>
        </section>
    )
}

function related(pair: FormatPairValue, current: FormatPairValue): boolean {
    return pair.from === current.from || pair.to === current.to || pair.from === current.to || pair.to === current.from
}
