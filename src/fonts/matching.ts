import { hexToOklch } from "@/colors/color-math";
import { COLORS } from "@/colors/colors";
import { nearestColor, type Picks } from "@/colors/matching";
import { PALETTES } from "@/colors/palettes";
import { FEELINGS, type Feeling } from "@/colors/types";

import { PAIRINGS, type Pairing } from "./pairings";
import { TYPEFACES, type Typeface } from "./typefaces";

/**
 * Fonts that match a set of colors, by feeling. Each color in the picks
 * stands for its nearest registry color, whose feelings count toward the
 * mood: the accent most, since it's the color people remember, and
 * near-neutral colors (white, cream, ink) much less, since they carry
 * little feeling of their own. Pairings and typefaces that share that
 * mood rank first. If the colors are exactly one of our palettes, the
 * pairing chosen for it leads.
 * No AI: the same colors always give the same fonts.
 */

const WEIGHT: Record<keyof Picks, number> = { accent: 3, support: 2, base: 1.5, text: 0.5 };

/** Near-neutral colors say little about mood; vivid ones say a lot. */
const vividness = (hex: string) => Math.min(1, 0.25 + hexToOklch(hex).c / 0.12);

/** How strongly the colors express each feeling. */
export function colorMood(picks: Picks): Map<Feeling, number> {
  const mood = new Map<Feeling, number>();
  for (const role of Object.keys(WEIGHT) as (keyof Picks)[]) {
    const weight = WEIGHT[role] * vividness(picks[role]);
    for (const feeling of nearestColor(picks[role]).feelings) {
      mood.set(feeling, (mood.get(feeling) ?? 0) + weight);
    }
  }
  return mood;
}

/** The palette these colors are, if they're exactly one of ours. */
export function paletteOf(picks: Picks) {
  const hex = (slug: string) => COLORS.find((color) => color.slug === slug)?.hex;
  return PALETTES.find(
    (palette) =>
      hex(palette.base) === picks.base.toUpperCase() &&
      hex(palette.support) === picks.support.toUpperCase() &&
      hex(palette.accent) === picks.accent.toUpperCase() &&
      hex(palette.text) === picks.text.toUpperCase(),
  );
}

const label = (feeling: Feeling) => FEELINGS.find((item) => item.id === feeling)!.label.toLowerCase();

function score(feelings: Feeling[], mood: Map<Feeling, number>) {
  return feelings.reduce((sum, feeling) => sum + (mood.get(feeling) ?? 0), 0);
}

/** The feelings shared with the colors, strongest first, as words: "warm and cozy". */
function shared(feelings: Feeling[], mood: Map<Feeling, number>) {
  const words = feelings
    .filter((feeling) => mood.has(feeling))
    .sort((a, b) => mood.get(b)! - mood.get(a)!)
    .slice(0, 2)
    .map(label);
  return words.join(" and ");
}

export interface PairingMatch {
  pairing: Pairing;
  /** Why it fits these colors, as one short sentence. */
  reason: string;
}

export function matchPairings(picks: Picks, count = 4): PairingMatch[] {
  const mood = colorMood(picks);
  const palette = paletteOf(picks);
  return PAIRINGS.map((pairing) => {
    const own = palette?.slug === pairing.palette;
    const words = shared(pairing.feelings, mood);
    return {
      pairing,
      rank: score(pairing.feelings, mood) + (own ? 100 : 0),
      reason: own
        ? `Chosen for the ${palette!.name} palette.`
        : words
          ? `Feels ${words}, like your colors.`
          : "A neutral pairing that suits most colors.",
    };
  })
    .sort((a, b) => b.rank - a.rank || PAIRINGS.indexOf(a.pairing) - PAIRINGS.indexOf(b.pairing))
    .slice(0, count)
    .map(({ pairing, reason }) => ({ pairing, reason }));
}

export interface TypefaceMatch {
  typeface: Typeface;
  reason: string;
}

/** Typefaces for one job (headings or body text) that share the colors' mood. */
export function matchTypefaces(picks: Picks, role: "heading" | "body", count = 6): TypefaceMatch[] {
  const mood = colorMood(picks);
  return TYPEFACES.filter((typeface) => typeface.roles.includes(role))
    .map((typeface) => ({ typeface, rank: score(typeface.feelings, mood), words: shared(typeface.feelings, mood) }))
    .sort((a, b) => b.rank - a.rank || TYPEFACES.indexOf(a.typeface) - TYPEFACES.indexOf(b.typeface))
    .slice(0, count)
    .map(({ typeface, words }) => ({
      typeface,
      reason: words ? `${typeface.name} feels ${words}, like your colors.` : `${typeface.name} suits most colors.`,
    }));
}
