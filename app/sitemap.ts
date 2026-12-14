import type { MetadataRoute } from "next";

import { getConversionFormats } from "@/lib/api.server";
import { pairSlug } from "@/lib/convert/formats";
import { availablePairPages, PAIR_PAGES } from "@/lib/convert/pair-pages";
import { siteUrl } from "@/lib/site";

/**
 * Public, indexable pages only. Auth screens and /history are noindex.
 * No `lastModified`: a build date on every URL is not a real change date, and
 * Google stops trusting the field once it sees that.
 */
export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  // A pair the API no longer converts is a 404, so it leaves the sitemap too.
  // If the API is down, list them all rather than none.
  const pairs = await getConversionFormats().then(availablePairPages, () => PAIR_PAGES);

  return [
    { url: siteUrl },
    { url: `${siteUrl}/converter` },
    ...pairs.map(({ from, to }) => ({ url: `${siteUrl}/converter/${pairSlug(from, to)}` })),
    { url: `${siteUrl}/help` },
    { url: `${siteUrl}/formats` },
  ];
}
