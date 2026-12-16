import type { MetadataRoute } from "next";

import { isIndexable, siteUrl } from "@/config/site-url";

export default function robots(): MetadataRoute.Robots {
  // Preview deployments: keep crawlers out entirely.
  if (!isIndexable()) {
    return { rules: { userAgent: "*", disallow: "/" } };
  }

  return {
    // Isolated previews exist only to be embedded by the studio.
    rules: { userAgent: "*", allow: "/", disallow: "/preview/" },
    sitemap: `${siteUrl}/sitemap.xml`,
    host: siteUrl,
  };
}
