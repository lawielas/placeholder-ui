import { PALETTES } from "@/colors/palettes";
import { COLORS, getColor } from "@/colors/colors";
import { FAMILIES } from "@/colors/types";
import { categoryLabel } from "@/config/categories";
import { docsPages } from "@/config/docs";
import { FONT_CATEGORIES } from "@/config/fonts";
import { pairingFonts, PAIRINGS } from "@/fonts/pairings";
import { TYPEFACES } from "@/fonts/typefaces";
import { getComponent, getComponentSlugs } from "@/registry/lookup";

import type { SearchEntry } from "./site-search";

const page = (title: string, href: string, description: string, ...keywords: string[]): SearchEntry => ({
  kind: "page",
  title,
  href,
  description,
  keywords,
});

/** Everything the site search can find. Server only: it loads every registry. */
export function buildSearchIndex(): SearchEntry[] {
  return [
    page("Components", "/components", "Browse every component, live", "gallery", "library"),
    page("Studio", "/studio", "Go back to the component you edited last", "editor", "customize"),
    page("Colors", "/colors", "Named colors with shades and meanings", "swatches", "hex"),
    page("Color playground", "/colors/playground", "Choose your own colors and check them", "contrast", "accessibility", "checker"),
    page("Palette wizard", "/colors/wizard", "Five questions to find your palette", "quiz", "help"),
    page("Brand palettes", "/colors/brands", "Curated palettes with reasons", "schemes"),
    page("Fonts", "/fonts", "Typefaces and where they work", "typography"),
    page("Font pairings", "/fonts/pairings", "Headings and body text that work together", "typography"),
    ...docsPages.map(({ href, label, description }) =>
      page(href === "/docs" ? "Docs" : `Docs: ${label}`, href, description, "documentation", "guide", "help"),
    ),
    ...getComponentSlugs().map((slug): SearchEntry => {
      const { definition } = getComponent(slug)!;
      return {
        kind: "component",
        title: definition.name,
        href: `/components/${slug}`,
        description: definition.description,
        keywords: [categoryLabel(definition.category), ...definition.tags],
      };
    }),
    ...PALETTES.map(
      (palette): SearchEntry => ({
        kind: "palette",
        title: palette.name,
        href: `/colors/brands/${palette.slug}`,
        description: palette.description,
        keywords: [palette.mode, ...palette.feelings, ...palette.industries],
        colors: [palette.base, palette.support, palette.accent].map((slug) => getColor(slug)!.hex),
      }),
    ),
    ...COLORS.map(
      (color): SearchEntry => ({
        kind: "color",
        title: color.name,
        href: `/colors/${color.slug}`,
        description: color.description,
        // With and without the #, whichever way it's pasted.
        keywords: [color.hex, color.hex.slice(1), FAMILIES.find((family) => family.id === color.family)!.label, ...color.feelings],
        colors: [color.hex],
      }),
    ),
    ...TYPEFACES.map(
      (typeface): SearchEntry => ({
        kind: "font",
        title: typeface.name,
        href: `/fonts/${typeface.id}`,
        description: typeface.summary,
        keywords: [
          FONT_CATEGORIES.find((category) => category.id === typeface.category)?.label ?? typeface.category,
          ...typeface.feelings,
        ],
      }),
    ),
    ...PAIRINGS.map((pairing): SearchEntry => {
      const { heading, body } = pairingFonts(pairing);
      return {
        kind: "pairing",
        title: pairing.name,
        href: `/fonts/pairings/${pairing.slug}`,
        description: pairing.description,
        keywords: [heading.name, body.name, ...pairing.feelings],
      };
    }),
  ];
}
