import { z } from "zod";

import { hexColor } from "../../shared/schema";
import type { ComponentDefinition } from "../../types";

import { BokehLights, bokehLightsDefaults, type BokehLightsConfig } from "./component";

export const bokehLights: ComponentDefinition<BokehLightsConfig> = {
  id: "bokeh-lights",
  name: "Bokeh Lights",
  description: "Soft, out-of-focus circles of light that float upward and glow.",
  category: "backgrounds",
  tags: ["bokeh", "lights", "blur", "glow", "particles", "night", "festive", "background", "animated", "creative"],
  version: "1.0.0",

  dependencies: [],
  styling: "tailwind",
  clientComponent: true,

  component: BokehLights,
  defaults: bokehLightsDefaults,

  schema: z
    .object({
      heading: z.string().max(40),
      subheading: z.string().max(80),
      baseColor: hexColor,
      headingColor: hexColor,
      colorA: hexColor,
      colorB: hexColor,
      colorC: hexColor,
      count: z.number().int().min(6).max(60),
      maxSize: z.number().int().min(40).max(240),
      softness: z.number().int().min(0).max(16),
      animate: z.boolean(),
      speed: z.number().int().min(6).max(40),
      height: z.number().int().min(240).max(640),
      borderRadius: z.number().int().min(0).max(32),
    })
    .strict(),

  controls: [
    { key: "heading", label: "Heading", type: "text", group: "Content", description: "Replaced by children in your app." },
    { key: "subheading", label: "Subheading", type: "text", group: "Content" },
    { key: "colorA", label: "Light 1", type: "color", group: "Lights" },
    { key: "colorB", label: "Light 2", type: "color", group: "Lights" },
    { key: "colorC", label: "Light 3", type: "color", group: "Lights" },
    { key: "count", label: "Lights", type: "slider", group: "Lights", min: 6, max: 60, step: 1 },
    { key: "maxSize", label: "Largest Light", type: "slider", group: "Lights", min: 40, max: 240, step: 5, unit: "px" },
    { key: "softness", label: "Out of Focus", type: "slider", group: "Lights", min: 0, max: 16, step: 1, unit: "px" },
    { key: "baseColor", label: "Background", type: "color", group: "Appearance" },
    { key: "headingColor", label: "Text Color", type: "color", group: "Appearance" },
    { key: "animate", label: "Animate", type: "boolean", group: "Animation" },
    { key: "speed", label: "Cycle Length", type: "slider", group: "Animation", min: 6, max: 40, step: 1, unit: "s", visibleWhen: { key: "animate", equals: true } },
    { key: "height", label: "Min Height", type: "slider", group: "Layout & Spacing", min: 240, max: 640, step: 10, unit: "px" },
    { key: "borderRadius", label: "Border Radius", type: "slider", group: "Shape", min: 0, max: 32, step: 1, unit: "px" },
  ],

  contrastPairs: [
    { label: "Text on background", foreground: "headingColor", background: "baseColor", kind: "large-text" },
  ],

  brand: { borderRadius: "radius" },

  presets: [
    { id: "city", name: "City Night", values: { baseColor: "#0C0A1A", headingColor: "#FFFFFF", colorA: "#F9A8D4", colorB: "#FCD34D", colorC: "#93C5FD" } },
    { id: "fairy", name: "Fairy Lights", values: { baseColor: "#140D02", headingColor: "#FFFBEB", colorA: "#FDE68A", colorB: "#FBBF24", colorC: "#FED7AA" } },
    { id: "underwater", name: "Underwater", values: { baseColor: "#02161C", headingColor: "#ECFEFF", colorA: "#67E8F9", colorB: "#5EEAD4", colorC: "#A5F3FC" } },
    { id: "festive", name: "Festive", values: { baseColor: "#0A1410", headingColor: "#FFFFFF", colorA: "#F87171", colorB: "#4ADE80", colorC: "#FDE047" } },
  ],
};
