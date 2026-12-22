import { contrastRatio, suggestForeground } from "@/lib/contrast";
import type { BrandColors, BrandKit } from "@/studio/brand-kit";

import { bestText, hexToOklch, mixHex, oklchToHex } from "./color-math";
import { requireColor } from "./colors";
import type { Palette } from "./types";

/**
 * Turn a palette (or a single color) into a brand kit, so the whole studio
 * can preview it. The mode the palette was designed for keeps its colors;
 * the other mode is derived from the same hues. Every pair the brand kit
 * checks is pushed just past AA, so the result never fails.
 */

// A little past the line, like the brand kit's own fixes.
const fix = (foreground: string, background: string, target: number) =>
  contrastRatio(foreground, background) >= target
    ? foreground
    : (suggestForeground(foreground, background, target) ?? foreground);

function finish(surface: string, text: string, accent: string): BrandColors {
  const readableText = fix(text, surface, 4.6);
  // 4.5:1, not just the 3:1 buttons need: components also use primary for link text.
  const primary = fix(accent, surface, 4.6);
  const onPrimary = fix(bestText(primary).hex, primary, 4.6);
  return {
    primary,
    onPrimary,
    surface,
    text: readableText,
    muted: fix(mixHex(readableText, surface, 0.35), surface, 4.6),
    border: mixHex(readableText, surface, 0.8),
  };
}

/** A dark surface and light text in the palette's own hue. */
function darkFrom(hueSource: string, accent: string) {
  const { c, h } = hexToOklch(hueSource);
  const surface = oklchToHex({ l: 0.2, c: Math.min(0.03, c), h });
  const text = oklchToHex({ l: 0.96, c: Math.min(0.012, c), h });
  return finish(surface, text, accent);
}

/** A light surface and dark text in the palette's own hue. */
function lightFrom(hueSource: string, accent: string) {
  const { c, h } = hexToOklch(hueSource);
  const surface = oklchToHex({ l: 0.985, c: Math.min(0.008, c), h });
  const text = oklchToHex({ l: 0.22, c: Math.min(0.03, c), h });
  return finish(surface, text, accent);
}

/** Rounder corners for playful palettes, tighter for serious or premium ones. */
function radiusFor(palette: Palette) {
  if (palette.feelings.includes("playful")) return 16;
  if (
    palette.feelings.some(
      (feeling) => feeling === "premium" || feeling === "serious",
    )
  )
    return 6;
  return 10;
}

export function paletteToKit(palette: Palette): BrandKit {
  const [base, support, accent, text] = [
    palette.base,
    palette.support,
    palette.accent,
    palette.text,
  ].map((slug) => requireColor(slug).hex);
  const own = finish(base, text, accent);
  return palette.mode === "light"
    ? {
        light: own,
        dark: darkFrom(support, accent),
        radius: radiusFor(palette),
      }
    : { light: lightFrom(base, accent), dark: own, radius: radiusFor(palette) };
}

/** A kit with one color as the primary, on neutral surfaces tinted by it. */
export function colorToKit(hex: string): BrandKit {
  return { light: lightFrom(hex, hex), dark: darkFrom(hex, hex), radius: 10 };
}
