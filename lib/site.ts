import type { Metadata } from "next";

/**
 * Canonical origin of the site, used for metadataBase, robots.txt, sitemap.xml
 * and JSON-LD. SITE_URL wins when set (e.g. to pin the exact Search Console
 * property); otherwise Vercel's production domain; localhost in dev.
 */
export const siteUrl = (
  process.env.SITE_URL ??
  (process.env.VERCEL_PROJECT_PRODUCTION_URL
    ? `https://${process.env.VERCEL_PROJECT_PRODUCTION_URL}`
    : "http://localhost:3000")
).replace(/\/$/, "");

export const siteName = "Proteu";

export const siteTitle = "Proteu · Comprimir e converter vídeo online";

/** Only what works today: recortar and redimensionar are still "em breve". */
export const siteDescription =
  "Comprima e converta vídeos e imagens online, sem instalar nada. Até 500 MB por arquivo, sem criar conta.";

/** The Open Graph fields every page shares; pages add title, description and url. */
export const openGraphBase = {
  type: "website",
  siteName,
  locale: "pt_BR",
} as const;

/**
 * The share image of app/opengraph-image.png and app/twitter-image.png (same
 * size and alt as their .alt.txt). The file convention only fills og:image on
 * pages that don't set `openGraph` themselves, so pageMetadata names it again.
 */
const shareImage = {
  width: 1200,
  height: 630,
  alt: "Proteu: dê outra forma aos seus vídeos. Converter, comprimir, recortar e redimensionar.",
  type: "image/png",
};

/**
 * Title, description, canonical, Open Graph and Twitter for one indexable page.
 * `openGraph` and `twitter` are replaced, not merged, by a child segment, so
 * each page sets them in full or it shows the home's title when shared.
 * `title` goes through the layout's "%s · Proteu" template.
 */
export function pageMetadata({ title, description, path }: { title: string; description: string; path: string }): Metadata {
  const fullTitle = `${title} · ${siteName}`;
  return {
    title,
    description,
    alternates: { canonical: path },
    openGraph: {
      ...openGraphBase,
      title: fullTitle,
      description,
      url: path,
      images: [{ url: "/opengraph-image.png", ...shareImage }],
    },
    twitter: {
      card: "summary_large_image",
      title: fullTitle,
      description,
      images: [{ url: "/twitter-image.png", ...shareImage }],
    },
  };
}
