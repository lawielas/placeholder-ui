import { z } from "zod";

import type { ComponentDefinition } from "../../types";

import {
  AuroraBackground,
  auroraBackgroundDefaults,
  type AuroraBackgroundConfig,
} from "./component";

const hexColor = z.string().regex(/^#[0-9a-fA-F]{6}$/);

export const auroraBackground: ComponentDefinition<AuroraBackgroundConfig> = {
  id: "aurora-background",
  name: "Aurora Background",
  description: "Slow-moving, blurred bands of light, like the northern lights.",
  category: "backgrounds",
  tags: ["aurora", "gradient", "background", "hero", "animated", "creative"],
  version: "1.0.0",

  dependencies: [],
  styling: "tailwind",
  clientComponent: true,

  component: AuroraBackground,
  defaults: auroraBackgroundDefaults,

  schema: z
    .object({
      heading: z.string().max(40),
      subheading: z.string().max(80),
      baseColor: hexColor,
      headingColor: hexColor,
      colorA: hexColor,
      colorB: hexColor,
      colorC: hexColor,
      intensity: z.number().int().min(10).max(100),
      blur: z.number().int().min(20).max(160),
      speed: z.number().int().min(4).max(40),
      animate: z.boolean(),
      height: z.number().int().min(200).max(640),
      borderRadius: z.number().int().min(0).max(32),
    })
    .strict(),

  controls: [
    { key: "heading", label: "Heading", type: "text", group: "Content", description: "Replaced by children in your app." },
    { key: "subheading", label: "Subheading", type: "text", group: "Content" },
    { key: "colorA", label: "Light 1", type: "color", group: "Aurora" },
    { key: "colorB", label: "Light 2", type: "color", group: "Aurora" },
    { key: "colorC", label: "Light 3", type: "color", group: "Aurora" },
    { key: "intensity", label: "Intensity", type: "slider", group: "Aurora", min: 10, max: 100, step: 1, unit: "%" },
    { key: "blur", label: "Softness", type: "slider", group: "Aurora", min: 20, max: 160, step: 5, unit: "px" },
    { key: "baseColor", label: "Sky Color", type: "color", group: "Appearance" },
    { key: "headingColor", label: "Text Color", type: "color", group: "Appearance" },
    { key: "animate", label: "Animate", type: "boolean", group: "Animation" },
    { key: "speed", label: "Cycle Length", type: "slider", group: "Animation", min: 4, max: 40, step: 1, unit: "s", visibleWhen: { key: "animate", equals: true } },
    { key: "height", label: "Min Height", type: "slider", group: "Layout & Spacing", min: 200, max: 640, step: 10, unit: "px" },
    { key: "borderRadius", label: "Border Radius", type: "slider", group: "Shape", min: 0, max: 32, step: 1, unit: "px" },
  ],

  contrastPairs: [
    { label: "Text on sky", foreground: "headingColor", background: "baseColor", kind: "large-text" },
  ],

  brand: { borderRadius: "radius" },

  presets: [
    { id: "polar", name: "Polar", values: { baseColor: "#030712", colorA: "#22D3EE", colorB: "#A855F7", colorC: "#34D399" } },
    { id: "ember", name: "Ember", values: { baseColor: "#1C0A05", colorA: "#F97316", colorB: "#EF4444", colorC: "#FBBF24" } },
    { id: "lagoon", name: "Lagoon", values: { baseColor: "#021B1F", colorA: "#2DD4BF", colorB: "#3B82F6", colorC: "#A3E635" } },
    { id: "dawn", name: "Dawn", values: { baseColor: "#FFF7ED", headingColor: "#1C1917", colorA: "#FDA4AF", colorB: "#C4B5FD", colorC: "#FDE68A", intensity: 80 } },
  ],
};
