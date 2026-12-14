import type { Metadata } from "next";

import { AppMain } from "@/components/app-main";
import { CompressGuide } from "@/components/compress/compress-guide";
import { Uploader } from "@/components/compress/upload/uploader/uploader";
import { pageMetadata, siteName, siteUrl } from "@/lib/site";

const description =
  "Comprima vídeos MP4, MOV, WEBM, MKV e AVI de até 500 MB, sem instalar nada e sem criar conta. Escolha o nível de compressão e baixe o vídeo mais leve.";

export const metadata: Metadata = pageMetadata({ title: "Comprimir vídeo online", description, path: "/" });

const jsonLd = {
  "@context": "https://schema.org",
  "@graph": [
    {
      "@type": "WebSite",
      "@id": `${siteUrl}/#website`,
      name: siteName,
      url: siteUrl,
      inLanguage: "pt-BR",
    },
    {
      "@type": "WebApplication",
      "@id": `${siteUrl}/#app`,
      name: siteName,
      url: siteUrl,
      description,
      applicationCategory: "MultimediaApplication",
      operatingSystem: "Any",
      browserRequirements: "Requires JavaScript",
      inLanguage: "pt-BR",
    },
  ],
};

export default function Home() {
  return (
    <AppMain className="flex flex-col">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd).replace(/</g, "\\u003c") }}
      />
      <Uploader />
      <CompressGuide />
    </AppMain>
  );
}
