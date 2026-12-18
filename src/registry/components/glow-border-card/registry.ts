import { z } from "zod";

import type { ComponentDefinition } from "../../types";

import {
  GlowBorderCard,
  glowBorderCardDefaults,
  type GlowBorderCardConfig,
} from "./component";

const hexColor = z.string().regex(/^#[0-9a-fA-F]{6}$/);

export const glowBorderCard: ComponentDefinition<GlowBorderCardConfig> = {
  id: "glow-border-card",
  name: "Glow Border Card",
  description: "A card framed by a rotating, glowing gradient border.",
  category: "cards",
  tags: ["card", "glow", "border", "gradient", "neon", "creative"],
  version: "1.0.0",

  dependencies: [],
  styling: "tailwind",
  clientComponent: true,

  component: GlowBorderCard,
  defaults: glowBorderCardDefaults,

  schema: z
    .object({
      heading: z.string().min(1).max(60),
      text: z.string().max(200),
      glowColorA: hexColor,
      glowColorB: hexColor,
      glowColorC: hexColor,
      backgroundColor: hexColor,
      textColor: hexColor,
      mutedColor: hexColor,
      borderWidth: z.number().int().min(1).max(8),
      glow: z.number().int().min(0).max(48),
      speed: z.number().int().min(2).max(30),
      animate: z.boolean(),
      borderRadius: z.number().int().min(0).max(36),
      width: z.number().int().min(240).max(480),
    })
    .strict(),

  controls: [
    { key: "heading", label: "Heading", type: "text", group: "Content" },
    { key: "text", label: "Text", type: "text", group: "Content", multiline: true },
    { key: "glowColorA", label: "Glow 1", type: "color", group: "Glow" },
    { key: "glowColorB", label: "Glow 2", type: "color", group: "Glow" },
    { key: "glowColorC", label: "Glow 3", type: "color", group: "Glow" },
    { key: "borderWidth", label: "Border Width", type: "slider", group: "Glow", min: 1, max: 8, step: 1, unit: "px" },
    { key: "glow", label: "Outer Glow", type: "slider", group: "Glow", min: 0, max: 48, step: 1, unit: "px" },
    { key: "backgroundColor", label: "Card Background", type: "color", group: "Appearance" },
    { key: "textColor", label: "Heading Color", type: "color", group: "Appearance" },
    { key: "mutedColor", label: "Text Color", type: "color", group: "Appearance" },
    { key: "animate", label: "Rotate", type: "boolean", group: "Animation" },
    { key: "speed", label: "Rotation Time", type: "slider", group: "Animation", min: 2, max: 30, step: 1, unit: "s", visibleWhen: { key: "animate", equals: true } },
    { key: "borderRadius", label: "Border Radius", type: "slider", group: "Shape", min: 0, max: 36, step: 1, unit: "px" },
    { key: "width", label: "Max Width", type: "slider", group: "Layout & Spacing", min: 240, max: 480, step: 10, unit: "px" },
  ],

  contrastPairs: [
    { label: "Heading", foreground: "textColor", background: "backgroundColor" },
    { label: "Text", foreground: "mutedColor", background: "backgroundColor" },
  ],

  brand: { borderRadius: "radius" },

  presets: [
    { id: "neon", name: "Neon", values: { glowColorA: "#8B5CF6", glowColorB: "#06B6D4", glowColorC: "#F472B6" } },
    { id: "fire", name: "Fire", values: { glowColorA: "#F97316", glowColorB: "#EF4444", glowColorC: "#FACC15" } },
    { id: "mint", name: "Mint", values: { glowColorA: "#34D399", glowColorB: "#A3E635", glowColorC: "#22D3EE" } },
    { id: "subtle", name: "Subtle", values: { borderWidth: 1, glow: 6, speed: 14 } },
  ],
};
