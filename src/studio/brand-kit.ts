import { z } from "zod";

import { getFont } from "@/config/fonts";
import type { AnyComponentDefinition, BrandToken } from "@/registry/types";

/**
 * A brand kit: a few tokens, in light and dark, that the studio applies to
 * every component that maps its settings to them (see `brand` in the
 * registry). It lives in this browser and in the shareable URL; your app
 * gets it as CSS variables (kitCss). Nothing is stored on a server.
 */

const hex = z.string().regex(/^#[0-9a-fA-F]{6}$/);

const colorsSchema = z
  .object({ primary: hex, onPrimary: hex, surface: hex, text: hex, muted: hex, border: hex })
  .strict();

// Only fonts on the list (src/config/fonts.ts); null means "your app's font".
const fontId = z.string().max(40).refine((id) => getFont(id) !== null);
const fontsSchema = z.object({ heading: fontId.nullable(), body: fontId.nullable() }).strict();

export const brandKitSchema = z
  .object({
    light: colorsSchema,
    dark: colorsSchema,
    radius: z.number().int().min(0).max(32),
    // Optional, so kits saved or shared before fonts existed still load.
    fonts: fontsSchema.optional(),
  })
  .strict();

export type BrandColors = z.infer<typeof colorsSchema>;
export type BrandFonts = z.infer<typeof fontsSchema>;
export type BrandKit = z.infer<typeof brandKitSchema>;
export type BrandMode = "light" | "dark";
export type ColorToken = Exclude<BrandToken, "radius">;

export const COLOR_TOKENS: { token: ColorToken; label: string; hint: string }[] = [
  { token: "primary", label: "Primary", hint: "Buttons, accents, active states" },
  { token: "onPrimary", label: "On primary", hint: "Text and icons on primary" },
  { token: "surface", label: "Surface", hint: "Cards, inputs, menus" },
  { token: "text", label: "Text", hint: "Headings and body text" },
  { token: "muted", label: "Muted text", hint: "Labels and secondary text" },
  { token: "border", label: "Border", hint: "Outlines and dividers" },
];

export const DEFAULT_KIT: BrandKit = {
  light: { primary: "#6D28D9", onPrimary: "#FFFFFF", surface: "#FFFFFF", text: "#1C1917", muted: "#57534E", border: "#D6D3D1" },
  dark: { primary: "#A78BFA", onPrimary: "#1C1917", surface: "#1C1917", text: "#FAFAF9", muted: "#A8A29E", border: "#44403C" },
  radius: 12,
};

/** The kit's heading and body fonts (null: your app's font). */
export function kitFonts(kit: BrandKit): BrandFonts {
  return { heading: kit.fonts?.heading ?? null, body: kit.fonts?.body ?? null };
}

/** The settings a component should take from the kit, in one mode. */
export function brandValues(definition: AnyComponentDefinition, kit: BrandKit, mode: BrandMode) {
  const values: Record<string, string | number> = {};
  for (const [key, token] of Object.entries(definition.brand ?? {}) as [string, BrandToken][]) {
    if (token === "radius") {
      // Fit the component's own range (a 32px card radius can't go on a 24px-max chip).
      const control = definition.controls.find((item: { key: string }) => item.key === key) as { min?: number; max?: number } | undefined;
      values[key] = Math.min(control?.max ?? kit.radius, Math.max(control?.min ?? 0, kit.radius));
    } else {
      values[key] = kit[mode][token];
    }
  }
  return values;
}

/** Base64url JSON, for the ?kit= link parameter. */
export function encodeKit(kit: BrandKit) {
  const json = JSON.stringify(kit);
  const base64 = typeof btoa === "function" ? btoa(json) : Buffer.from(json).toString("base64");
  return base64.replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "");
}

/** Reads a kit from a link or file; anything invalid is ignored (null). */
export function decodeKit(value: string | null | undefined): BrandKit | null {
  if (!value || value.length > 2000) return null;
  try {
    const base64 = value.replace(/-/g, "+").replace(/_/g, "/");
    const json = typeof atob === "function" ? atob(base64) : Buffer.from(base64, "base64").toString();
    return parseKit(JSON.parse(json));
  } catch {
    return null;
  }
}

export function parseKit(value: unknown): BrandKit | null {
  const result = brandKitSchema.safeParse(value);
  return result.success ? result.data : null;
}

const VARIABLES: Record<ColorToken, string> = {
  primary: "--pui-primary",
  onPrimary: "--pui-on-primary",
  surface: "--pui-surface",
  text: "--pui-text",
  muted: "--pui-muted",
  border: "--pui-border",
};

/** The kit as CSS variables for your app (light, dark class, and dark system setting). */
export function kitCss(kit: BrandKit) {
  const block = (colors: BrandColors, indent = "  ") =>
    COLOR_TOKENS.map(({ token }) => `${indent}${VARIABLES[token]}: ${colors[token]};`).join("\n");
  const { heading, body } = kitFonts(kit);
  const names = [...new Set([heading, body].filter((id): id is string => id !== null))].map((id) => getFont(id)!.name);
  const fontNote = names.length
    ? `/* Fonts: ${names.join(" and ")}. Install them with the Font tab next to the code in the studio. */\n`
    : "";
  return `/* PlaceholderUI brand kit: paste into your global stylesheet. */
${fontNote}:root {
${block(kit.light)}
  --pui-radius: ${kit.radius}px;
}

/* Dark: with a "dark" class on <html> (e.g. Tailwind's dark mode)… */
.dark {
${block(kit.dark)}
}

/* …or following the system setting when you don't toggle a class. */
@media (prefers-color-scheme: dark) {
  :root:not(.light) {
${block(kit.dark, "    ")}
  }
}
`;
}

const STORAGE_KEY = "pui:brand-kit";

export type StoredKit = { kit: BrandKit; enabled: boolean };

export function readStoredKit(): StoredKit | null {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return null;
    const value: unknown = JSON.parse(raw);
    if (typeof value !== "object" || value === null) return null;
    const kit = parseKit((value as { kit?: unknown }).kit);
    return kit ? { kit, enabled: (value as { enabled?: unknown }).enabled === true } : null;
  } catch {
    return null;
  }
}

export function storeKit(stored: StoredKit) {
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(stored));
  } catch {
    // Private mode or full storage: the kit still works for this visit.
  }
}
