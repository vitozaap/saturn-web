import type { MetadataRoute } from "next";

import { siteUrl } from "@/lib/site";

export default function robots(): MetadataRoute.Robots {
  // Only Railway's production environment is indexable. PR and other
  // environments copy production's variables (SITE_URL included), so they
  // would serve production's canonicals as duplicate content.
  const railwayEnv = process.env.RAILWAY_ENVIRONMENT_NAME;
  if (railwayEnv && railwayEnv !== "production") {
    return { rules: { userAgent: "*", disallow: "/" } };
  }

  return {
    rules: {
      userAgent: "*",
      allow: "/",
      // Auth pages stay crawlable on purpose: they carry a noindex meta tag,
      // which crawlers can only see if they are allowed to fetch the page.
      disallow: ["/api/", "/history"],
    },
    sitemap: `${siteUrl}/sitemap.xml`,
  };
}
