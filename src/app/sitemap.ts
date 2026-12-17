import type { MetadataRoute } from "next";

import { siteUrl } from "@/config/site-url";
import { getComponentSlugs } from "@/registry/lookup";

/** Every public page. Studio previews (/preview/*) are intentionally left out. */
export default function sitemap(): MetadataRoute.Sitemap {
  const pages: { path: string; priority: number }[] = [
    { path: "/", priority: 1 },
    { path: "/components", priority: 0.9 },
    { path: "/studio", priority: 0.8 },
    { path: "/docs", priority: 0.6 },
    { path: "/docs/getting-started", priority: 0.7 },
    { path: "/docs/fonts", priority: 0.6 },
    { path: "/docs/contributing", priority: 0.5 },
    ...getComponentSlugs().map((slug) => ({ path: `/components/${slug}`, priority: 0.8 })),
  ];

  return pages.map(({ path, priority }) => ({
    url: `${siteUrl}${path === "/" ? "" : path}`,
    changeFrequency: "weekly",
    priority,
  }));
}
