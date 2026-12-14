import type { Metadata } from "next"
import { notFound } from "next/navigation"

import { AppMain } from "@/components/app-main"
import { Converter } from "@/components/convert/converter"
import { PairLinks } from "@/components/convert/pair-links"
import { getConversionFormats } from "@/lib/api.server"
import { pairSlug, targetsFor } from "@/lib/convert/formats"
import { availablePairPages, findPairPage, PAIR_PAGES } from "@/lib/convert/pair-pages"
import { pageMetadata, siteName, siteUrl } from "@/lib/site"

type Props = { params: Promise<{ par: string }> }

// Only the curated pairs exist (plan §10, P-17); any other slug is a 404.
export const dynamicParams = false

export function generateStaticParams() {
    return PAIR_PAGES.map(({ from, to }) => ({ par: pairSlug(from, to) }))
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
    const pair = findPairPage((await params).par)
    if (!pair) return {}
    return pageMetadata({
        title: `Converter ${pair.from} para ${pair.to}`,
        description: pair.lead,
        path: `/converter/${pairSlug(pair.from, pair.to)}`,
    })
}

/**
 * /converter/mov-para-mp4 and friends: the same converter with the pair's
 * hero, the target pre-selected when the dropped file matches, and a short FAQ.
 */
export default async function ConverterPairPage({ params }: Props) {
    const pair = findPairPage((await params).par)
    if (!pair) notFound()

    const matrix = await getConversionFormats()
    // The API dropped this pair: no page that offers what it would refuse.
    if (!targetsFor(matrix, pair.from).includes(pair.to)) notFound()

    const url = `${siteUrl}/converter/${pairSlug(pair.from, pair.to)}`
    const jsonLd = {
        "@context": "https://schema.org",
        "@graph": [
            {
                "@type": "WebApplication",
                "@id": `${url}#app`,
                name: `${siteName} — ${pair.from} para ${pair.to}`,
                url,
                description: pair.lead,
                applicationCategory: "MultimediaApplication",
                operatingSystem: "Any",
                browserRequirements: "Requires JavaScript",
                inLanguage: "pt-BR",
            },
            {
                "@type": "FAQPage",
                "@id": `${url}#faq`,
                mainEntity: pair.faq.map(({ question, answer }) => ({
                    "@type": "Question",
                    name: question,
                    acceptedAnswer: { "@type": "Answer", text: answer },
                })),
            },
        ],
    }

    return (
        <AppMain className="flex flex-col">
            <script
                type="application/ld+json"
                dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd).replace(/</g, "\\u003c") }}
            />
            <Converter
                matrix={matrix}
                initialPair={{ from: pair.from, to: pair.to }}
                intro={{ from: pair.from, to: pair.to, lead: pair.lead }}
            />
            <section
                aria-labelledby="perguntas"
                className="grid gap-6 border-t px-4 pt-10 pb-12 md:px-gutter md:pt-14 md:pb-[72px] @4xl:grid-cols-[minmax(0,1fr)_minmax(0,2fr)] @4xl:gap-14"
            >
                <div>
                    <p className="label-mono">Perguntas</p>
                    <h2 id="perguntas" className="mt-3 text-xl font-semibold tracking-[-0.03em] text-balance md:text-3xl">
                        {pair.from} para {pair.to}, sem dúvida.
                    </h2>
                </div>
                <dl className="grid md:grid-cols-2 md:gap-x-10">
                    {pair.faq.map(({ question, answer }) => (
                        <div key={question} className="border-t py-5">
                            <dt className="text-base font-semibold tracking-tight">{question}</dt>
                            <dd className="mt-2 text-sm leading-normal text-pretty text-muted-foreground">{answer}</dd>
                        </div>
                    ))}
                </dl>
            </section>
            <PairLinks pairs={availablePairPages(matrix)} current={pair} />
        </AppMain>
    )
}
