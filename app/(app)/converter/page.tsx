import type { Metadata } from "next"

import { AppMain } from "@/components/app-main"
import { Converter } from "@/components/convert/converter"
import { PairLinks } from "@/components/convert/pair-links"
import { getConversionFormats } from "@/lib/api.server"
import { availablePairPages } from "@/lib/convert/pair-pages"
import { pageMetadata, siteName, siteUrl } from "@/lib/site"

const description =
    "Converta vídeos e imagens para outro formato: MOV para MP4, HEIC para JPG, vídeo para GIF ou MP3. O Proteu reconhece o arquivo e mostra só os formatos que funcionam com ele."

export const metadata: Metadata = pageMetadata({ title: "Converter vídeo e imagem", description, path: "/converter" })

const jsonLd = {
    "@context": "https://schema.org",
    "@type": "WebApplication",
    "@id": `${siteUrl}/converter#app`,
    name: `${siteName} — Converter`,
    url: `${siteUrl}/converter`,
    description,
    applicationCategory: "MultimediaApplication",
    operatingSystem: "Any",
    browserRequirements: "Requires JavaScript",
    inLanguage: "pt-BR",
}

export default async function ConverterPage() {
    // The API's matrix is the single source of truth, kept for a day in the
    // fetch cache (lib/api.server.ts). `next build` tries to prerender this
    // page and runs this fetch before bailing out to dynamic (the root layout
    // reads the session), so the build needs a reachable API_URL — on purpose:
    // the UI never offers a pair the API would refuse.
    const matrix = await getConversionFormats()
    return (
        <AppMain className="flex flex-col">
            <script
                type="application/ld+json"
                dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd).replace(/</g, "\\u003c") }}
            />
            <Converter matrix={matrix} />
            <PairLinks pairs={availablePairPages(matrix)} />
        </AppMain>
    )
}
