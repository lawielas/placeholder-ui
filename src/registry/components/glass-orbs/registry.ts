import { z } from "zod";

import { hexColor } from "../../shared/schema";
import type { ComponentDefinition } from "../../types";

import { GlassOrbs, glassOrbsDefaults, type GlassOrbsConfig } from "./component";

export const glassOrbs: ComponentDefinition<GlassOrbsConfig> = {
  id: "glass-orbs",
  name: "Glass Orbs",
  description: "Glassmorphism: glowing orbs drift behind a frosted, see-through panel.",
  category: "backgrounds",
  tags: ["glass", "glassmorphism", "frosted", "blur", "orbs", "background", "hero", "animated", "creative"],
  version: "1.0.0",

  dependencies: [],
  styling: "tailwind",
  clientComponent: true,

  component: GlassOrbs,
  defaults: glassOrbsDefaults,

  schema: z
    .object({
      heading: z.string().max(40),
      subheading: z.string().max(80),
      baseColor: hexColor,
      headingColor: hexColor,
      orbA: hexColor,
      orbB: hexColor,
      orbC: hexColor,
      showPanel: z.boolean(),
      glassTint: hexColor,
      glassOpacity: z.number().int().min(0).max(60),
      glassBlur: z.number().int().min(0).max(40),
      glassEdge: z.boolean(),
      animate: z.boolean(),
      speed: z.number().int().min(4).max(40),
      height: z.number().int().min(240).max(640),
      borderRadius: z.number().int().min(0).max(32),
    })
    .strict(),

  controls: [
    { key: "heading", label: "Heading", type: "text", group: "Content", description: "Replaced by children in your app." },
    { key: "subheading", label: "Subheading", type: "text", group: "Content" },
    { key: "showPanel", label: "Glass Panel", type: "boolean", group: "Glass" },
    { key: "glassTint", label: "Glass Tint", type: "color", group: "Glass", visibleWhen: { key: "showPanel", equals: true } },
    { key: "glassOpacity", label: "Tint Strength", type: "slider", group: "Glass", min: 0, max: 60, step: 1, unit: "%", visibleWhen: { key: "showPanel", equals: true } },
    { key: "glassBlur", label: "Frost", type: "slider", group: "Glass", min: 0, max: 40, step: 1, unit: "px", visibleWhen: { key: "showPanel", equals: true } },
    { key: "glassEdge", label: "Shiny Edge", type: "boolean", group: "Glass", visibleWhen: { key: "showPanel", equals: true } },
    { key: "orbA", label: "Orb 1", type: "color", group: "Orbs" },
    { key: "orbB", label: "Orb 2", type: "color", group: "Orbs" },
    { key: "orbC", label: "Orb 3", type: "color", group: "Orbs" },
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
    { id: "midnight", name: "Midnight", values: { baseColor: "#0B1020", headingColor: "#FFFFFF", glassTint: "#FFFFFF", glassOpacity: 10, orbA: "#F472B6", orbB: "#60A5FA", orbC: "#A78BFA" } },
    { id: "frost", name: "Frost", values: { baseColor: "#E0E7FF", headingColor: "#0F172A", glassTint: "#FFFFFF", glassOpacity: 35, orbA: "#F9A8D4", orbB: "#93C5FD", orbC: "#FDE68A" } },
    { id: "citrus", name: "Citrus", values: { baseColor: "#1A1405", headingColor: "#FFFBEB", glassTint: "#FEF3C7", glassOpacity: 12, orbA: "#F59E0B", orbB: "#84CC16", orbC: "#F97316" } },
    { id: "ocean", name: "Ocean", values: { baseColor: "#03141F", headingColor: "#ECFEFF", glassTint: "#CFFAFE", glassOpacity: 10, orbA: "#06B6D4", orbB: "#2563EB", orbC: "#14B8A6" } },
  ],
};
