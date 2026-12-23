import type { MetadataRoute } from "next";

import { COLORS } from "@/colors/colors";
import { PALETTES } from "@/colors/palettes";
import { siteUrl } from "@/config/site-url";
import { PAIRINGS } from "@/fonts/pairings";
import { TYPEFACES } from "@/fonts/typefaces";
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
    { path: "/colors", priority: 0.9 },
    { path: "/colors/wizard", priority: 0.8 },
    { path: "/colors/playground", priority: 0.8 },
    { path: "/colors/brands", priority: 0.8 },
    ...PALETTES.map((palette) => ({ path: `/colors/brands/${palette.slug}`, priority: 0.7 })),
    ...COLORS.map((color) => ({ path: `/colors/${color.slug}`, priority: 0.6 })),
    { path: "/fonts", priority: 0.9 },
    { path: "/fonts/pairings", priority: 0.8 },
    ...PAIRINGS.map((pairing) => ({ path: `/fonts/pairings/${pairing.slug}`, priority: 0.7 })),
    ...TYPEFACES.map((typeface) => ({ path: `/fonts/${typeface.id}`, priority: 0.6 })),
  ];

  return pages.map(({ path, priority }) => ({
    url: `${siteUrl}${path === "/" ? "" : path}`,
    changeFrequency: "weekly",
    priority,
  }));
}
