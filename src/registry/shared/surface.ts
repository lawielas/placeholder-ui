import { hexColor } from "./schema";

/**
 * Registry pieces for components drawn on their own surface (cards, fields,
 * boards): six colors, their contrast checks, brand-kit mapping and
 * Light/Dark themes. The counterpart of blocks.ts for smaller things.
 */

export const surfaceSchema = {
  surfaceColor: hexColor,
  textColor: hexColor,
  mutedColor: hexColor,
  accentColor: hexColor,
  onAccentColor: hexColor,
  borderColor: hexColor,
};

export const surfaceControls = [
  { key: "surfaceColor", label: "Surface", type: "color", group: "Appearance" },
  { key: "textColor", label: "Text", type: "color", group: "Appearance" },
  { key: "mutedColor", label: "Muted Text", type: "color", group: "Appearance" },
  { key: "accentColor", label: "Accent", type: "color", group: "Appearance" },
  { key: "onAccentColor", label: "On Accent", type: "color", group: "Appearance" },
  { key: "borderColor", label: "Border", type: "color", group: "Appearance" },
] as const;

export const surfacePairs = [
  { label: "Text", foreground: "textColor", background: "surfaceColor" },
  { label: "Muted text", foreground: "mutedColor", background: "surfaceColor" },
  { label: "Accent", foreground: "accentColor", background: "surfaceColor" },
  { label: "On accent", foreground: "onAccentColor", background: "accentColor" },
] as const;

export const surfaceBrand = {
  surfaceColor: "surface",
  textColor: "text",
  mutedColor: "muted",
  accentColor: "primary",
  onAccentColor: "onPrimary",
  borderColor: "border",
} as const;

/** Light and Dark theme presets around one accent, plus a component's own extras. */
export function surfaceThemes<L extends object, D extends object>(
  lightAccent: string,
  darkAccent: string,
  light: L = {} as L,
  dark: D = {} as D,
) {
  return [
    {
      group: "Theme",
      id: "light",
      name: "Light",
      values: {
        surfaceColor: "#FFFFFF",
        textColor: "#1C1917",
        mutedColor: "#57534E",
        accentColor: lightAccent,
        onAccentColor: "#FFFFFF",
        borderColor: "#D6D3D1",
        ...light,
      },
    },
    {
      group: "Theme",
      id: "dark",
      name: "Dark",
      values: {
        surfaceColor: "#1C1917",
        textColor: "#F5F5F4",
        mutedColor: "#A8A29E",
        accentColor: darkAccent,
        onAccentColor: "#1C1917",
        borderColor: "#57534E",
        ...dark,
      },
    },
  ];
}
