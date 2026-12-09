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

export const siteTitle = "Proteu - Dê outra forma aos seus vídeos";

export const siteDescription =
  "Converta, comprima, recorte e redimensione seus vídeos em um só lugar. Dê outra forma aos seus vídeos.";
