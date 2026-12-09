import type { MetadataRoute } from "next";

import { siteUrl } from "@/lib/site";

/** Public, indexable pages only. Auth screens and /history are noindex. */
export default function sitemap(): MetadataRoute.Sitemap {
  const lastModified = new Date();

  return [
    { url: siteUrl, lastModified, changeFrequency: "weekly", priority: 1 },
    { url: `${siteUrl}/help`, lastModified, changeFrequency: "monthly", priority: 0.8 },
    { url: `${siteUrl}/formats`, lastModified, changeFrequency: "monthly", priority: 0.8 },
  ];
}
