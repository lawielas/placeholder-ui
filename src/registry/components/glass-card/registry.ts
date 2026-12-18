import { z } from "zod";

import type { ComponentDefinition } from "../../types";

import { GlassCard, glassCardDefaults, type GlassCardConfig } from "./component";

const hexColor = z.string().regex(/^#[0-9a-fA-F]{6}$/);

export const glassCard: ComponentDefinition<GlassCardConfig> = {
  id: "glass-card",
  name: "Glass Card",
  description: "A frosted-glass panel floating over drifting colored light.",
  category: "cards",
  tags: ["glass", "glassmorphism", "frosted", "blur", "card", "creative"],
  version: "1.0.0",

  dependencies: [],
  styling: "tailwind",
  clientComponent: true,

  component: GlassCard,
  defaults: glassCardDefaults,

  schema: z
    .object({
      eyebrow: z.string().max(30),
      heading: z.string().min(1).max(60),
      text: z.string().max(200),
      textColor: hexColor,
      stageColor: hexColor,
      orbColorA: hexColor,
      orbColorB: hexColor,
      orbColorC: hexColor,
      glassOpacity: z.number().int().min(0).max(60),
      tint: z.number().int().min(20).max(85),
      blur: z.number().int().min(0).max(40),
      saturation: z.number().int().min(100).max(220),
      borderOpacity: z.number().int().min(0).max(70),
      borderRadius: z.number().int().min(0).max(40),
      width: z.number().int().min(260).max(520),
      animate: z.boolean(),
    })
    .strict(),

  controls: [
    { key: "eyebrow", label: "Eyebrow", type: "text", group: "Content" },
    { key: "heading", label: "Heading", type: "text", group: "Content" },
    { key: "text", label: "Text", type: "text", group: "Content", multiline: true },
    { key: "glassOpacity", label: "Frost", type: "slider", group: "Glass", min: 0, max: 60, step: 1, unit: "%" },
    {
      key: "tint",
      label: "Glass Tint",
      type: "slider",
      group: "Glass",
      min: 20,
      max: 85,
      step: 1,
      unit: "%",
      description: "Tints the glass with the stage color so text stays readable over the moving lights.",
    },
    { key: "blur", label: "Blur", type: "slider", group: "Glass", min: 0, max: 40, step: 1, unit: "px" },
    { key: "saturation", label: "Saturation", type: "slider", group: "Glass", min: 100, max: 220, step: 5, unit: "%" },
    { key: "borderOpacity", label: "Edge Highlight", type: "slider", group: "Glass", min: 0, max: 70, step: 1, unit: "%" },
    { key: "textColor", label: "Text Color", type: "color", group: "Appearance" },
    { key: "stageColor", label: "Stage Color", type: "color", group: "Appearance" },
    { key: "orbColorA", label: "Light 1", type: "color", group: "Appearance" },
    { key: "orbColorB", label: "Light 2", type: "color", group: "Appearance" },
    { key: "orbColorC", label: "Light 3", type: "color", group: "Appearance" },
    { key: "borderRadius", label: "Border Radius", type: "slider", group: "Shape", min: 0, max: 40, step: 1, unit: "px" },
    { key: "width", label: "Card Width", type: "slider", group: "Layout & Spacing", min: 260, max: 520, step: 10, unit: "px" },
    { key: "animate", label: "Drifting Lights", type: "boolean", group: "Animation" },
  ],

  contrastPairs: [
    { label: "Text on stage", foreground: "textColor", background: "stageColor" },
  ],

  brand: { borderRadius: "radius" },

  presets: [
    { id: "nebula", name: "Nebula", values: { stageColor: "#120B2E", orbColorA: "#8B5CF6", orbColorB: "#EC4899", orbColorC: "#06B6D4" } },
    { id: "ocean", name: "Ocean", values: { stageColor: "#04172B", orbColorA: "#0EA5E9", orbColorB: "#14B8A6", orbColorC: "#6366F1" } },
    { id: "sunset", name: "Sunset", values: { stageColor: "#2A0A12", orbColorA: "#F97316", orbColorB: "#E11D48", orbColorC: "#FACC15" } },
    { id: "frost", name: "Heavy frost", values: { glassOpacity: 30, blur: 32, borderOpacity: 50 } },
  ],
};
