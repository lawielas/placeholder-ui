import { expect, it } from "vitest";

import { COLORS } from "@/colors/colors";
import { PALETTES } from "@/colors/palettes";
import { PAIRINGS } from "@/fonts/pairings";
import { TYPEFACES } from "@/fonts/typefaces";
import { getComponentSlugs } from "@/registry/lookup";
import * as slugs from "@/registry/slugs.generated";

// src/proxy.ts answers 404 for anything missing here, so a gap would hide a real page.
it.each([
  ["components", slugs.componentSlugs, getComponentSlugs()],
  ["colors", slugs.colorSlugs, COLORS.map((color) => color.slug)],
  ["palettes", slugs.paletteSlugs, PALETTES.map((palette) => palette.slug)],
  ["fonts", slugs.fontSlugs, TYPEFACES.map((typeface) => typeface.id)],
  ["pairings", slugs.pairingSlugs, PAIRINGS.map((pairing) => pairing.slug)],
])("the generated %s slugs match the pages", (_, generated, real) => {
  expect([...generated].sort()).toEqual([...real].sort());
});
