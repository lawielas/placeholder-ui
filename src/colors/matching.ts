import {
  contrastRatio,
  formatRatio,
  luminance,
  parseHex,
  suggestForeground,
} from "@/lib/contrast";

import { bestText, distance, hexToOklch, mixHex } from "./color-math";
import { COLORS, getColor } from "./colors";
import type { RoleColors } from "./kit";
import { PALETTES } from "./palettes";
import type { Color } from "./types";

/**
 * Color matching for the playground: which registry colors suit each role
 * (base, support, accent, text) next to the colors already chosen, what
 * the choices mean for accessibility, and the smallest change that fixes a
 * failing pair. Like the rest of the registry it is curated, not AI: a
 * match comes from the hand-picked companions, the palettes that already
 * pair two colors, and contrast rules. tests/colors.test.ts checks it.
 */

export type Role = keyof RoleColors;
export type Picks = RoleColors;

export const ROLES: {
  id: Role;
  label: string;
  hint: string;
  share?: number;
}[] = [
  { id: "base", label: "Base", hint: "Page backgrounds", share: 60 },
  {
    id: "support",
    label: "Support",
    hint: "Sections, cards and panels",
    share: 30,
  },
  {
    id: "accent",
    label: "Accent",
    hint: "Buttons, links and highlights",
    share: 10,
  },
  { id: "text", label: "Text", hint: "Headings and body copy" },
];

export const roleLabel = (role: Role) =>
  ROLES.find((r) => r.id === role)!.label;

const ratio = contrastRatio;
const cap = (value: number, max: number) => Math.min(value, max);

/* ---------- What the palettes already know ---------- */

/** How often each color fills each role, across the palettes. */
const roleUse = new Map<string, Record<Role, number>>();
/** How many palettes put two colors together (in any roles). */
const together = new Map<string, Map<string, number>>();

for (const palette of PALETTES) {
  const slugs = [palette.base, palette.support, palette.accent, palette.text];
  (["base", "support", "accent", "text"] as const).forEach((role, index) => {
    const slug = slugs[index];
    const use = roleUse.get(slug) ?? {
      base: 0,
      support: 0,
      accent: 0,
      text: 0,
    };
    use[role] += 1;
    roleUse.set(slug, use);
  });
  for (const a of slugs)
    for (const b of slugs) {
      if (a === b) continue;
      const row = together.get(a) ?? new Map<string, number>();
      row.set(b, (row.get(b) ?? 0) + 1);
      together.set(a, row);
    }
}

/* ---------- Names for any hex ---------- */

export function nearestColor(hex: string, exclude?: string): Color {
  let best = COLORS[0];
  let bestDistance = Infinity;
  for (const color of COLORS) {
    if (color.slug === exclude) continue;
    const d = distance(color.hex, hex);
    if (d < bestDistance) {
      best = color;
      bestDistance = d;
    }
  }
  return best;
}

/** The registry color with exactly this hex, if any. */
export const namedColor = (hex: string) =>
  COLORS.find((color) => color.hex === hex.toUpperCase());

/** A registry color close enough to stand in for a custom hex (for companions and palettes). */
function standIn(hex: string): Color | undefined {
  const near = nearestColor(hex);
  return distance(near.hex, hex) < 4 ? near : undefined;
}

/** "Cobalt", or "near Cobalt" for a custom hex. */
export function describeHex(hex: string) {
  const exact = namedColor(hex);
  if (exact) return exact.name;
  return `Custom, near ${nearestColor(hex).name}`;
}

/* ---------- Which role a single color suits ---------- */

/**
 * Where a color most naturally goes: very light or very dark neutrals carry
 * the page, dark neutrals are text, saturated colors are accents and the
 * soft ones in between are support.
 */
export function roleFor(hex: string): Role {
  const { l, c } = hexToOklch(hex);
  const named = namedColor(hex);
  const use = named ? roleUse.get(named.slug) : undefined;
  // What the palettes already do with it wins, when they agree.
  if (use) {
    const [top, count] = (Object.entries(use) as [Role, number][]).sort(
      (a, b) => b[1] - a[1],
    )[0];
    if (count >= 2) return top;
  }
  if (l >= 0.93 && c < 0.04) return "base";
  if (l <= 0.3 && c < 0.06) return "text";
  if (c >= 0.08) return "accent";
  return l >= 0.6 ? "support" : "accent";
}

/** Light-first or dark-first, from the base. */
export const modeOf = (base: string): "light" | "dark" =>
  hexToOklch(base).l >= 0.6 ? "light" : "dark";

/* ---------- Suggestions for a role ---------- */

export interface Suggestion {
  color: Color;
  score: number;
  /** Why it matches, most telling first. */
  reasons: string[];
}

type Rule = { ok: boolean; hard: boolean };

/** The contrast a candidate needs in a role, against what's already picked. */
function rules(role: Role, hex: string, picks: Partial<Picks>): Rule[] {
  const { base, support, accent, text } = picks;
  const list: Rule[] = [];
  const need = (other: string | undefined, target: number, hard: boolean) => {
    if (other) list.push({ ok: ratio(hex, other) >= target, hard });
  };
  if (role === "text") {
    need(base, 4.5, true);
    need(support, 4.5, true);
  } else if (role === "accent") {
    need(base, 3, true);
    need(support, 3, false);
    // Filled buttons need a label that reads on them.
    list.push({ ok: bestText(hex).ratio >= 4.5, hard: true });
  } else if (role === "support") {
    need(text, 4.5, true);
    need(accent, 3, false);
    // Visible against the page, but quiet next to it.
    if (base) {
      list.push({ ok: distance(hex, base) >= 3, hard: true });
      list.push({ ok: ratio(hex, base) < 2, hard: false });
    }
  } else {
    need(text, 4.5, true);
    need(accent, 3, true);
    // Sections sit on the page: both light or both dark.
    if (support) list.push({ ok: modeOf(hex) === modeOf(support), hard: true });
  }
  return list;
}

const ROLE_NOUN: Record<Role, string> = {
  base: "a base",
  support: "support",
  accent: "an accent",
  text: "text",
};

function scoreFor(role: Role, color: Color, picks: Partial<Picks>): Suggestion {
  let score = 0;
  const reasons: { weight: number; text: string }[] = [];
  const others = (Object.entries(picks) as [Role, string][]).filter(
    ([other]) => other !== role,
  );

  for (const [, hex] of others) {
    const named = namedColor(hex) ?? standIn(hex);
    if (!named) continue;
    if (
      named.companions.includes(color.slug) ||
      color.companions.includes(named.slug)
    ) {
      score += 4;
      reasons.push({
        weight: 4,
        text: `Goes with ${named.name} (hand-picked)`,
      });
    }
    const shared = together.get(color.slug)?.get(named.slug) ?? 0;
    if (shared > 0) {
      score += cap(shared, 2) * 1.5;
      reasons.push({
        weight: 3,
        text: `Paired with ${named.name} in ${shared} palette${shared > 1 ? "s" : ""}`,
      });
    }
  }

  const used = roleUse.get(color.slug)?.[role] ?? 0;
  if (used > 0) {
    score += cap(used, 3);
    reasons.push({
      weight: 2,
      text: `Used as ${ROLE_NOUN[role]} in ${used} palette${used > 1 ? "s" : ""}`,
    });
  }

  const { l, c } = hexToOklch(color.hex);
  if (role === "base") {
    if (l >= 0.93 || l <= 0.25) score += 1.5;
    if (c < 0.03) score += 1.5;
    // A saturated page is tiring to read on, whatever it goes with.
    else if (c >= 0.06) score -= 4;
  } else if (role === "text") {
    if (c < 0.05) score += 1;
    if (picks.base) {
      const r = ratio(color.hex, picks.base);
      if (r >= 7) score += 1;
      reasons.push({
        weight: 1,
        text: `Reads at ${formatRatio(r)} on the base${r >= 7 ? " (AAA)" : ""}`,
      });
    }
  } else if (role === "accent") {
    if (c >= 0.1) score += 2;
    if (picks.base)
      reasons.push({
        weight: 1,
        text: `Stands out at ${formatRatio(ratio(color.hex, picks.base))} from the base`,
      });
  } else {
    if (picks.base && modeOf(color.hex) === modeOf(picks.base)) score += 1;
    // Quiet, and in the accent's hue or neutral, so it supports rather than competes.
    if (c < 0.06) score += 1.5;
    if (picks.accent && c > 0.015) {
      const accentHue = hexToOklch(picks.accent).h;
      const gap = Math.abs(
        ((hexToOklch(color.hex).h - accentHue + 540) % 360) - 180,
      );
      if (gap <= 40 && hexToOklch(picks.accent).c > 0.04) {
        score += 2;
        reasons.push({
          weight: 2.5,
          text: `A quieter take on the accent's hue`,
        });
      } else if (c >= 0.06) score -= 4;
    }
    if (picks.text)
      reasons.push({
        weight: 1,
        text: `Text reads at ${formatRatio(ratio(picks.text, color.hex))} on it`,
      });
  }

  for (const rule of rules(role, color.hex, picks))
    if (!rule.ok) score -= rule.hard ? 6 : 3;

  return {
    color,
    score,
    reasons: reasons
      .sort((a, b) => b.weight - a.weight)
      .slice(0, 3)
      .map((r) => r.text),
  };
}

/**
 * Registry colors for one role, best first. Colors that would fail a
 * required contrast against the other picks are left out (unless nothing
 * passes, then the closest calls come back).
 */
export function suggest(
  role: Role,
  picks: Partial<Picks>,
  limit = 6,
): Suggestion[] {
  const taken = new Set(
    (Object.entries(picks) as [Role, string][])
      .filter(([other]) => other !== role)
      .map(([, hex]) => hex.toUpperCase()),
  );
  const context = { ...picks };
  delete context[role];
  const candidates = COLORS.filter((color) => !taken.has(color.hex));
  const passing = candidates.filter((color) =>
    rules(role, color.hex, context).every((rule) => rule.ok || !rule.hard),
  );
  return (passing.length > 0 ? passing : candidates)
    .map((color) => scoreFor(role, color, context))
    .sort(
      (a, b) => b.score - a.score || a.color.name.localeCompare(b.color.name),
    )
    .slice(0, limit);
}

/** The order empty roles are filled: the page first, then what sits on it. */
const FILL_ORDER: Role[] = ["base", "text", "accent", "support"];

/** Fill every missing role with its best match. */
export function complete(seed: Partial<Picks>): Picks {
  const picks: Partial<Picks> = { ...seed };
  for (const role of FILL_ORDER)
    if (!picks[role]) picks[role] = suggest(role, picks, 1)[0].color.hex;
  return picks as Picks;
}

/** A full set of picks around one color, placed in the role it suits. */
export function picksAround(hex: string): { role: Role; picks: Picks } {
  const role = roleFor(hex);
  return { role, picks: complete({ [role]: hex.toUpperCase() }) };
}

/* ---------- Accessibility checks and fixes ---------- */

export type CheckLevel = "pass" | "warn" | "fail";

export interface Fix {
  role: Role;
  hex: string;
  label: string;
}

export interface Check {
  id: string;
  title: string;
  /** The two colors, for the sample. */
  foreground: string;
  background: string;
  ratio: number;
  /** The ratio it needs (0 when the check isn't a ratio). */
  needed: number;
  level: CheckLevel;
  /** What this means for the people using it. */
  meaning: string;
  fixes: Fix[];
}

/**
 * Move a color the least it can until it reaches `target` against every
 * background. Each step fixes the worst pair, moving toward black or white.
 */
export function nudge(hex: string, against: string[], target: number) {
  let value = hex.toUpperCase();
  for (let i = 0; i < 6; i++) {
    const worst = [...against].sort(
      (a, b) => ratio(value, a) - ratio(value, b),
    )[0];
    if (!worst || ratio(value, worst) >= target) break;
    value = suggestForeground(value, worst, target + 0.05) ?? value;
  }
  return value;
}

const direction = (from: string, to: string) =>
  luminance(parseHex(to)!) > luminance(parseHex(from)!) ? "Lighten" : "Darken";

/** A fix that moves `hex`, plus the closest registry color that also passes. */
function fixesFor(
  role: Role,
  hex: string,
  passes: (candidate: string) => boolean,
  adjusted: string,
): Fix[] {
  const fixes: Fix[] = [];
  if (adjusted !== hex.toUpperCase() && passes(adjusted))
    fixes.push({
      role,
      hex: adjusted,
      label: `${direction(hex, adjusted)} ${roleLabel(role).toLowerCase()} to ${adjusted}`,
    });
  const named = [...COLORS]
    .sort((a, b) => distance(a.hex, adjusted) - distance(b.hex, adjusted))
    .find((color) => color.hex !== hex.toUpperCase() && passes(color.hex));
  if (named && distance(named.hex, hex) < 30)
    fixes.push({ role, hex: named.hex, label: `Use ${named.name}` });
  return fixes;
}

export function checkPicks({ base, support, accent, text }: Picks): Check[] {
  const checks: Check[] = [];

  // 1. Body text on the page.
  {
    const r = ratio(text, base);
    const passes = (candidate: string) =>
      ratio(candidate, base) >= 4.5 && ratio(candidate, support) >= 4.5;
    checks.push({
      id: "text-base",
      title: "Text on base",
      foreground: text,
      background: base,
      ratio: r,
      needed: 4.5,
      level: r >= 4.5 ? "pass" : "fail",
      meaning:
        r >= 7
          ? "Body text is easy to read for everyone, and passes AAA (7:1)."
          : r >= 4.5
            ? "Body text passes AA. For long reading, 7:1 (AAA) is kinder still."
            : r >= 3
              ? "Only large headings (24px and up) pass. Body text will be hard to read with low vision, or on a phone in sunlight."
              : "Text won't be readable for many people. WCAG AA needs 4.5:1 for body text.",
      fixes:
        r >= 4.5
          ? []
          : fixesFor("text", text, passes, nudge(text, [base, support], 4.5)),
    });
  }

  // 2. Text inside cards and sections.
  {
    const r = ratio(text, support);
    const passes = (candidate: string) =>
      ratio(text, candidate) >= 4.5 && distance(candidate, base) >= 3;
    checks.push({
      id: "text-support",
      title: "Text on support",
      foreground: text,
      background: support,
      ratio: r,
      needed: 4.5,
      level: r >= 4.5 ? "pass" : "fail",
      meaning:
        r >= 4.5
          ? "Text in cards, panels and sections stays readable."
          : "Text inside cards and sections will be hard to read. The support color needs more contrast with the text.",
      fixes:
        r >= 4.5
          ? []
          : fixesFor("support", support, passes, nudge(support, [text], 4.5)),
    });
  }

  // 3. Buttons and focus rings against the page (WCAG 1.4.11, non-text contrast).
  {
    const r = ratio(accent, base);
    const passes = (candidate: string) => ratio(candidate, base) >= 3;
    checks.push({
      id: "accent-base",
      title: "Accent against base",
      foreground: accent,
      background: base,
      ratio: r,
      needed: 3,
      level: r >= 3 ? "pass" : "fail",
      meaning:
        r >= 3
          ? "Buttons, focus rings and active states stand out from the page."
          : "Buttons, focus rings and selected states won't stand out; people with low vision may miss them. Controls need 3:1.",
      fixes:
        r >= 3
          ? []
          : fixesFor("accent", accent, passes, nudge(accent, [base], 3)),
    });
  }

  // 4. The accent as link text.
  {
    const r = ratio(accent, base);
    const linkHex = nudge(accent, [base], 4.6);
    const passes = (candidate: string) => ratio(candidate, base) >= 4.5;
    checks.push({
      id: "accent-link",
      title: "Accent as link text",
      foreground: accent,
      background: base,
      ratio: r,
      needed: 4.5,
      level: r >= 4.5 ? "pass" : "warn",
      meaning:
        r >= 4.5
          ? "Links in the accent color are readable as text."
          : `Fine for filled buttons, but too light for link text. Your brand kit will use ${linkHex} for links so they pass.`,
      fixes: r >= 4.5 ? [] : fixesFor("accent", accent, passes, linkHex),
    });
  }

  // 5. Labels on filled buttons.
  {
    const label = bestText(accent);
    const passes = (candidate: string) =>
      bestText(candidate).ratio >= 4.5 && ratio(candidate, base) >= 3;
    checks.push({
      id: "button-label",
      title: "Button labels on accent",
      foreground: label.hex,
      background: accent,
      ratio: label.ratio,
      needed: 4.5,
      level: label.ratio >= 4.5 ? "pass" : "fail",
      meaning:
        label.ratio >= 4.5
          ? `Buttons get ${label.hex === "#FFFFFF" ? "white" : "near-black"} labels that read clearly.`
          : "Neither white nor black text reads well on this accent, so button labels will be hard to read. A darker or lighter accent fixes it.",
      fixes:
        label.ratio >= 4.5
          ? []
          : fixesFor("accent", accent, passes, nudge(accent, [label.hex], 4.5)),
    });
  }

  // 6. Buttons inside cards.
  {
    const r = ratio(accent, support);
    const passes = (candidate: string) =>
      ratio(candidate, support) >= 3 && ratio(candidate, base) >= 3;
    checks.push({
      id: "accent-support",
      title: "Accent on support",
      foreground: accent,
      background: support,
      ratio: r,
      needed: 3,
      level: r >= 3 ? "pass" : "warn",
      meaning:
        r >= 3
          ? "Buttons and links inside cards and sections still stand out."
          : "Buttons inside cards and sections blend in. Keep actions on the base, or adjust the accent.",
      fixes:
        r >= 3
          ? []
          : fixesFor(
              "accent",
              accent,
              passes,
              nudge(accent, [support, base], 3),
            ),
    });
  }

  // 7. Sections that can be told apart from the page.
  {
    const gap = distance(support, base);
    const visible = gap >= 3;
    const passes = (candidate: string) =>
      distance(candidate, base) >= 3 && ratio(text, candidate) >= 4.5;
    // Step the support away from the base, toward the text, until it shows.
    let adjusted = support;
    for (let amount = 0.04; amount <= 0.2 && !passes(adjusted); amount += 0.02)
      adjusted = mixHex(base, text, amount);
    checks.push({
      id: "support-base",
      title: "Support against base",
      foreground: support,
      background: base,
      ratio: ratio(support, base),
      needed: 0,
      level: visible ? "pass" : "warn",
      meaning: visible
        ? "Cards and sections stand apart from the page at a glance."
        : "Cards and sections blend into the page. Give them a border, or choose a support color a little further from the base.",
      fixes: visible ? [] : fixesFor("support", support, passes, adjusted),
    });
  }

  return checks;
}

/* ---------- Reading and writing picks in a link ---------- */

/** A slug from the registry or a 6-digit hex (with or without #). */
export function parseColorParam(value: string | null): string | null {
  if (!value) return null;
  const named = getColor(value);
  if (named) return named.hex;
  const hex = value.startsWith("#") ? value : `#${value}`;
  return parseHex(hex) ? hex.toUpperCase() : null;
}

/** Slugs for named colors, hex digits for custom ones. */
export const colorParam = (hex: string) =>
  namedColor(hex)?.slug ?? hex.replace("#", "").toUpperCase();
