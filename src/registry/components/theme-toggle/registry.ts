import { z } from "zod";

import type { ComponentDefinition } from "../../types";

import { ThemeToggle, themeToggleDefaults, type ThemeToggleConfig } from "./component";

const hexColor = z.string().regex(/^#[0-9a-fA-F]{6}$/);

export const themeToggle: ComponentDefinition<ThemeToggleConfig> = {
  id: "theme-toggle",
  name: "Theme Toggle",
  description: "A dark-mode toggle whose sun morphs into a moon.",
  category: "elements",
  tags: ["theme", "dark mode", "light mode", "toggle", "sun", "moon", "switch", "element"],
  version: "1.0.0",

  dependencies: [],
  styling: "tailwind",
  clientComponent: true,

  component: ThemeToggle,
  defaults: themeToggleDefaults,

  schema: z
    .object({
      label: z.string().trim().min(1, "Screen readers need a name, e.g. Dark mode.").max(30),
      variant: z.enum(["icon", "pill"]),
      startDark: z.boolean(),
      applyToPage: z.boolean(),
      size: z.number().int().min(32).max(64),
      lightColor: hexColor,
      lightIconColor: hexColor,
      darkColor: hexColor,
      darkIconColor: hexColor,
    })
    .strict(),

  controls: [
    { key: "label", label: "Label", type: "text", group: "Content", description: "Read by screen readers with on or off, e.g. “Dark mode, pressed”." },
    {
      key: "variant",
      label: "Style",
      type: "select",
      group: "Appearance",
      options: [
        { label: "Icon button", value: "icon" },
        { label: "Sliding pill", value: "pill" },
      ],
    },
    { key: "startDark", label: "Start Dark", type: "boolean", group: "Behavior" },
    {
      key: "applyToPage",
      label: "Apply to Page",
      type: "boolean",
      group: "Behavior",
      description: "Adds the “dark” class and color-scheme to <html>, for Tailwind's dark: variant.",
    },
    { key: "lightColor", label: "Light Background", type: "color", group: "Appearance" },
    { key: "lightIconColor", label: "Sun Color", type: "color", group: "Appearance" },
    { key: "darkColor", label: "Dark Background", type: "color", group: "Appearance" },
    { key: "darkIconColor", label: "Moon Color", type: "color", group: "Appearance" },
    { key: "size", label: "Size", type: "slider", group: "Layout & Spacing", min: 32, max: 64, step: 1, unit: "px" },
  ],

  contrastPairs: [
    { label: "Sun", foreground: "lightIconColor", background: "lightColor", kind: "graphic" },
    { label: "Moon", foreground: "darkIconColor", background: "darkColor", kind: "graphic" },
  ],

  presets: [
    { id: "warm", name: "Warm", values: { lightColor: "#FEF3C7", lightIconColor: "#B45309", darkColor: "#1E1B4B", darkIconColor: "#E0E7FF" } },
    { id: "pill", name: "Sliding pill", values: { variant: "pill" } },
    { id: "mono", name: "Mono", values: { lightColor: "#F5F5F4", lightIconColor: "#1C1917", darkColor: "#1C1917", darkIconColor: "#FAFAF9" } },
  ],
};
