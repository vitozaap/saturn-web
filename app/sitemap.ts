import type { MetadataRoute } from "next";

import { pairSlug } from "@/lib/convert/formats";
import { PAIR_PAGES } from "@/lib/convert/pair-pages";
import { siteUrl } from "@/lib/site";

/** Public, indexable pages only. Auth screens and /history are noindex. */
export default function sitemap(): MetadataRoute.Sitemap {
  const lastModified = new Date();

  return [
    { url: siteUrl, lastModified, changeFrequency: "weekly", priority: 1 },
    { url: `${siteUrl}/converter`, lastModified, changeFrequency: "weekly", priority: 0.9 },
    ...PAIR_PAGES.map(({ from, to }) => ({
      url: `${siteUrl}/converter/${pairSlug(from, to)}`,
      lastModified,
      changeFrequency: "monthly" as const,
      priority: 0.7,
    })),
    { url: `${siteUrl}/help`, lastModified, changeFrequency: "monthly", priority: 0.8 },
    { url: `${siteUrl}/formats`, lastModified, changeFrequency: "monthly", priority: 0.8 },
  ];
}
