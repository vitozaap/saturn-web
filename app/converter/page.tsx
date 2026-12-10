import type { Metadata } from "next"

import { AppMain } from "@/components/app-main"
import { Converter } from "@/components/convert/converter"
import { getConversionFormats } from "@/lib/api.server"
import { siteName, siteUrl } from "@/lib/site"

const description =
    "Converta vídeos e imagens para outro formato: MOV para MP4, HEIC para JPG, vídeo para GIF ou MP3. O Proteu reconhece o arquivo e mostra só os formatos que funcionam com ele."

export const metadata: Metadata = {
    title: "Converter vídeo e imagem",
    description,
    alternates: { canonical: "/converter" },
    // Not public until launch (plan phase 8b): reachable only by URL.
    robots: { index: false, follow: false },
}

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
    // fetch cache (lib/api.server.ts). The route is dynamic (the root layout
    // reads the session), so it is fetched on the first request, not at build:
    // if the API is down then, the page errors instead of offering stale pairs.
    const matrix = await getConversionFormats()
    return (
        <AppMain className="flex flex-col">
            <script
                type="application/ld+json"
                dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd).replace(/</g, "\\u003c") }}
            />
            <Converter matrix={matrix} />
        </AppMain>
    )
}
