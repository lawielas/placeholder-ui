import { z } from "zod";

import { hexColor } from "../../shared/schema";
import type { ComponentDefinition } from "../../types";

import { GlassTiles, glassTilesDefaults, type GlassTilesConfig } from "./component";

export const glassTiles: ComponentDefinition<GlassTilesConfig> = {
  id: "glass-tiles",
  name: "Glass Tiles",
  description: "Bright color moves behind a wall of frosted glass tiles, sharp in the gaps.",
  category: "backgrounds",
  tags: ["glass", "glassmorphism", "frosted", "tiles", "grid", "blur", "background", "animated", "creative"],
  version: "1.0.0",

  dependencies: [],
  styling: "tailwind",
  clientComponent: true,

  component: GlassTiles,
  defaults: glassTilesDefaults,

  schema: z
    .object({
      heading: z.string().max(40),
      subheading: z.string().max(80),
      baseColor: hexColor,
      headingColor: hexColor,
      colorA: hexColor,
      colorB: hexColor,
      colorC: hexColor,
      tileSize: z.number().int().min(32).max(160),
      gap: z.number().int().min(0).max(16),
      frost: z.number().int().min(2).max(40),
      tint: hexColor,
      tintStrength: z.number().int().min(0).max(40),
      edges: z.boolean(),
      animate: z.boolean(),
      speed: z.number().int().min(4).max(40),
      height: z.number().int().min(240).max(640),
      borderRadius: z.number().int().min(0).max(32),
    })
    .strict(),

  controls: [
    { key: "heading", label: "Heading", type: "text", group: "Content", description: "Replaced by children in your app." },
    { key: "subheading", label: "Subheading", type: "text", group: "Content" },
    { key: "tileSize", label: "Tile Size", type: "slider", group: "Glass", min: 32, max: 160, step: 4, unit: "px" },
    { key: "gap", label: "Gap", type: "slider", group: "Glass", min: 0, max: 16, step: 1, unit: "px" },
    { key: "frost", label: "Frost", type: "slider", group: "Glass", min: 2, max: 40, step: 1, unit: "px" },
    { key: "tint", label: "Glass Tint", type: "color", group: "Glass" },
    { key: "tintStrength", label: "Tint Strength", type: "slider", group: "Glass", min: 0, max: 40, step: 1, unit: "%" },
    { key: "edges", label: "Tile Edges", type: "boolean", group: "Glass" },
    { key: "colorA", label: "Light 1", type: "color", group: "Lights" },
    { key: "colorB", label: "Light 2", type: "color", group: "Lights" },
    { key: "colorC", label: "Light 3", type: "color", group: "Lights" },
    { key: "baseColor", label: "Background", type: "color", group: "Appearance" },
    { key: "headingColor", label: "Text Color", type: "color", group: "Appearance" },
    { key: "animate", label: "Animate", type: "boolean", group: "Animation" },
    { key: "speed", label: "Cycle Length", type: "slider", group: "Animation", min: 4, max: 40, step: 1, unit: "s", visibleWhen: { key: "animate", equals: true } },
    { key: "height", label: "Min Height", type: "slider", group: "Layout & Spacing", min: 240, max: 640, step: 10, unit: "px" },
    { key: "borderRadius", label: "Border Radius", type: "slider", group: "Shape", min: 0, max: 32, step: 1, unit: "px" },
  ],

  contrastPairs: [
    { label: "Text on background", foreground: "headingColor", background: "baseColor", kind: "large-text" },
  ],

  brand: { borderRadius: "radius" },

  presets: [
    { id: "neon", group: "Theme", name: "Neon", values: { baseColor: "#09090B", headingColor: "#FFFFFF", tint: "#FFFFFF", tintStrength: 6, colorA: "#22D3EE", colorB: "#F43F5E", colorC: "#FACC15" } },
    { id: "bathroom", group: "Theme", name: "Shower Glass", values: { baseColor: "#F1F5F9", headingColor: "#0F172A", tint: "#FFFFFF", tintStrength: 30, colorA: "#38BDF8", colorB: "#A78BFA", colorC: "#34D399" } },
    { id: "ember", group: "Theme", name: "Ember", values: { baseColor: "#120705", headingColor: "#FFF7ED", tint: "#FED7AA", tintStrength: 8, colorA: "#F97316", colorB: "#DC2626", colorC: "#FBBF24" } },
    { id: "mosaic", name: "Mosaic", group: "Tiles", values: { tileSize: 40, gap: 3, frost: 10 } },
    { id: "panes", name: "Panes", group: "Tiles", values: { tileSize: 72, gap: 4, frost: 24 } },
    { id: "windows", name: "Windows", group: "Tiles", values: { tileSize: 140, gap: 8, frost: 32 } },
  ],
};
