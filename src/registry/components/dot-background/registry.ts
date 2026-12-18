import { z } from "zod";

import type { ComponentDefinition } from "../../types";

import { DotBackground, dotBackgroundDefaults, type DotBackgroundConfig } from "./component";

const hexColor = z.string().regex(/^#[0-9a-fA-F]{6}$/);

export const dotBackground: ComponentDefinition<DotBackgroundConfig> = {
  id: "dot-background",
  name: "Dot Background",
  description: "A lightweight dot grid backdrop with an optional soft fade.",
  category: "backgrounds",
  tags: ["background", "dots", "grid", "pattern", "hero"],
  version: "1.0.0",

  dependencies: [],
  styling: "tailwind",
  clientComponent: false,

  component: DotBackground,
  defaults: dotBackgroundDefaults,

  schema: z
    .object({
      heading: z.string().max(60),
      dotColor: hexColor,
      backgroundColor: hexColor,
      headingColor: hexColor,
      dotSize: z.number().int().min(1).max(4),
      spacing: z.number().int().min(8).max(48),
      fade: z.boolean(),
      fadeSize: z.number().int().min(10).max(90),
      height: z.number().int().min(160).max(600),
      borderRadius: z.number().int().min(0).max(32),
    })
    .strict(),

  controls: [
    { key: "heading", label: "Heading", type: "text", group: "Content", description: "Replaced by children in your app." },
    { key: "dotColor", label: "Dot Color", type: "color", group: "Appearance" },
    { key: "backgroundColor", label: "Background", type: "color", group: "Appearance" },
    { key: "headingColor", label: "Heading Color", type: "color", group: "Appearance" },
    { key: "dotSize", label: "Dot Size", type: "slider", group: "Pattern", min: 1, max: 4, step: 1, unit: "px" },
    { key: "spacing", label: "Spacing", type: "slider", group: "Pattern", min: 8, max: 48, step: 1, unit: "px" },
    { key: "fade", label: "Fade Edges", type: "boolean", group: "Effects" },
    { key: "fadeSize", label: "Fade Start", type: "slider", group: "Effects", min: 10, max: 90, step: 1, unit: "%", visibleWhen: { key: "fade", equals: true } },
    { key: "height", label: "Min Height", type: "slider", group: "Layout & Spacing", min: 160, max: 600, step: 10, unit: "px" },
    { key: "borderRadius", label: "Border Radius", type: "slider", group: "Shape", min: 0, max: 32, step: 1, unit: "px" },
  ],

  contrastPairs: [
    { label: "Heading", foreground: "headingColor", background: "backgroundColor", kind: "large-text" },
  ],

  brand: { backgroundColor: "surface", headingColor: "text", borderRadius: "radius" },

  presets: [
    { id: "paper", name: "Paper", values: { dotColor: "#A8A29E", backgroundColor: "#FAFAF9", headingColor: "#0C0A09" } },
    { id: "midnight", name: "Midnight", values: { dotColor: "#3F3F46", backgroundColor: "#09090B", headingColor: "#FAFAFA" } },
    { id: "violet", name: "Violet", values: { dotColor: "#A78BFA", backgroundColor: "#F5F3FF", headingColor: "#2E1065" } },
    { id: "dense", name: "Dense", values: { spacing: 12, dotSize: 1, fadeSize: 40 } },
  ],
};
