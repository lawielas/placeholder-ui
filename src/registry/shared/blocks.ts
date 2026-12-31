import { z } from "zod";

import { hexColor, LOGO_MAX_BYTES, LOGO_TYPES } from "./schema";

/**
 * Registry pieces every block shares: the heading level, the five block
 * colors, their contrast checks, brand-kit mapping and Light/Dark themes.
 * Blocks spread these in and add their own settings.
 */

export const headingLevel = z.enum(["h1", "h2"]);

/** Upload a logo to replace the sample Acme mark. */
export function logoControl(group = "Brand") {
  return {
    key: "logo",
    label: "Logo",
    type: "image",
    group,
    accept: LOGO_TYPES,
    maxBytes: LOGO_MAX_BYTES,
    description: "Replaces the sample mark. A square or wide logo works best.",
  } as const;
}

/** The "Heading Level" control; `follows` names what goes one level down. */
export function headingLevelControl(follows: string, group = "Layout") {
  return {
    key: "headingLevel" as const,
    label: "Heading Level",
    type: "select" as const,
    group,
    description: `${follows} follow one level down.`,
    options: [
      { label: "h2", value: "h2" },
      { label: "h1", value: "h1" },
    ],
  };
}

/** The same control for blocks whose title is their only heading. */
export const titleLevelControl = {
  key: "headingLevel" as const,
  label: "Heading Level",
  type: "select" as const,
  group: "Layout",
  options: [
    { label: "h2", value: "h2" },
    { label: "h1", value: "h1" },
  ],
};

export const blockColorSchema = {
  backgroundColor: hexColor,
  textColor: hexColor,
  mutedColor: hexColor,
  accentColor: hexColor,
  borderColor: hexColor,
};

export const blockColorControls = [
  {
    key: "backgroundColor",
    label: "Background",
    type: "color",
    group: "Appearance",
  },
  { key: "textColor", label: "Text", type: "color", group: "Appearance" },
  {
    key: "mutedColor",
    label: "Muted Text",
    type: "color",
    group: "Appearance",
  },
  { key: "accentColor", label: "Accent", type: "color", group: "Appearance" },
  { key: "borderColor", label: "Border", type: "color", group: "Appearance" },
] as const;

export const radiusControl = {
  key: "borderRadius",
  label: "Corner Radius",
  type: "slider",
  group: "Shape",
  min: 0,
  max: 28,
  step: 1,
  unit: "px",
} as const;

/** Text, muted text and accent (as text) on the block background. */
export const blockContrastPairs = [
  { label: "Text", foreground: "textColor", background: "backgroundColor" },
  {
    label: "Muted text",
    foreground: "mutedColor",
    background: "backgroundColor",
  },
  { label: "Accent", foreground: "accentColor", background: "backgroundColor" },
] as const;

export const blockBrand = {
  backgroundColor: "surface",
  textColor: "text",
  mutedColor: "muted",
  accentColor: "primary",
  borderColor: "border",
} as const;

export const LIGHT = {
  backgroundColor: "#FFFFFF",
  textColor: "#1C1917",
  mutedColor: "#57534E",
  accentColor: "#6D28D9",
  borderColor: "#E7E5E4",
};
export const DARK = {
  backgroundColor: "#0C0A09",
  textColor: "#FAFAF9",
  mutedColor: "#A8A29E",
  accentColor: "#A78BFA",
  borderColor: "#292524",
};

/** Light and Dark theme presets: the shared block palette plus a block's own extras. */
export function themePresets<L extends object, D extends object>(
  light: L = {} as L,
  dark: D = {} as D,
) {
  return [
    {
      group: "Theme",
      id: "light",
      name: "Light",
      values: { ...LIGHT, ...light },
    },
    { group: "Theme", id: "dark", name: "Dark", values: { ...DARK, ...dark } },
  ];
}
