import { z } from "zod";

import type { ComponentDefinition } from "../../types";

import { Navbar, navbarDefaults, type NavbarConfig } from "./component";

const hexColor = z.string().regex(/^#[0-9a-fA-F]{6}$/);

export const navbar: ComponentDefinition<NavbarConfig> = {
  id: "navbar",
  name: "Navbar",
  description: "A responsive top bar that collapses into a menu based on its own width.",
  category: "navigation",
  tags: ["navbar", "header", "navigation", "menu", "responsive"],
  version: "1.0.0",

  dependencies: [],
  styling: "tailwind",
  clientComponent: true,

  component: Navbar,
  defaults: navbarDefaults,

  schema: z
    .object({
      brand: z.string().min(1).max(24),
      links: z
        .string()
        .max(120)
        .refine((value) => {
          const count = value.split(",").filter((item) => item.trim()).length;
          return count >= 1 && count <= 6;
        }, "List 1 to 6 links, separated by commas."),
      ctaLabel: z.string().max(20),
      showCta: z.boolean(),
      backgroundColor: hexColor,
      textColor: hexColor,
      mutedColor: hexColor,
      accentColor: hexColor,
      ctaTextColor: hexColor,
      borderColor: hexColor,
      height: z.number().int().min(48).max(88),
      borderRadius: z.number().int().min(0).max(24),
      maxWidth: z.number().int().min(320).max(1200),
    })
    .strict(),

  controls: [
    { key: "brand", label: "Brand", type: "text", group: "Content" },
    { key: "links", label: "Links", type: "text", group: "Content", description: "Comma-separated, up to 6." },
    { key: "showCta", label: "Show Button", type: "boolean", group: "Content" },
    { key: "ctaLabel", label: "Button Text", type: "text", group: "Content", visibleWhen: { key: "showCta", equals: true } },
    { key: "backgroundColor", label: "Background", type: "color", group: "Appearance" },
    { key: "textColor", label: "Brand Color", type: "color", group: "Appearance" },
    { key: "mutedColor", label: "Link Color", type: "color", group: "Appearance" },
    { key: "accentColor", label: "Accent", type: "color", group: "Appearance" },
    { key: "ctaTextColor", label: "Button Text Color", type: "color", group: "Appearance", visibleWhen: { key: "showCta", equals: true } },
    { key: "borderColor", label: "Border", type: "color", group: "Appearance" },
    { key: "height", label: "Height", type: "slider", group: "Layout & Spacing", min: 48, max: 88, step: 1, unit: "px" },
    {
      key: "maxWidth",
      label: "Width",
      type: "slider",
      group: "Layout & Spacing",
      min: 320,
      max: 1200,
      step: 10,
      unit: "px",
      description: "Below about 576px the links collapse into a menu.",
    },
    { key: "borderRadius", label: "Border Radius", type: "slider", group: "Shape", min: 0, max: 24, step: 1, unit: "px" },
  ],

  contrastPairs: [
    { label: "Brand", foreground: "textColor", background: "backgroundColor" },
    { label: "Links", foreground: "mutedColor", background: "backgroundColor" },
    { label: "Button text", foreground: "ctaTextColor", background: "accentColor", when: { key: "showCta", equals: true } },
  ],

  brand: { backgroundColor: "surface", textColor: "text", mutedColor: "muted", accentColor: "primary", borderColor: "border", borderRadius: "radius" },

  presets: [
    { group: "Theme", id: "light", name: "Light", values: { backgroundColor: "#FFFFFF", textColor: "#0C0A09", mutedColor: "#57534E", accentColor: "#6D28D9", ctaTextColor: "#FFFFFF", borderColor: "#E7E5E4" } },
    { group: "Theme", id: "dark", name: "Dark", values: { backgroundColor: "#0C0A09", textColor: "#FAFAF9", mutedColor: "#A8A29E", accentColor: "#A78BFA", ctaTextColor: "#0C0A09", borderColor: "#292524" } },
    { id: "ocean", name: "Ocean", values: { backgroundColor: "#F0F9FF", textColor: "#0C4A6E", mutedColor: "#0369A1", accentColor: "#0369A1", ctaTextColor: "#FFFFFF", borderColor: "#BAE6FD" } },
    { id: "mobile", name: "Mobile", values: { maxWidth: 380 } },
  ],
};
