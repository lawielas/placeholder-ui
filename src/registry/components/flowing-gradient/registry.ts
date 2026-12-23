import { z } from "zod";

import { hexColor } from "../../shared/schema";
import type { ComponentDefinition } from "../../types";

import {
  FlowingGradient,
  flowingGradientDefaults,
  type FlowingGradientConfig,
} from "./component";

export const flowingGradient: ComponentDefinition<FlowingGradientConfig> = {
  id: "flowing-gradient",
  name: "Flowing Gradient",
  description: "Four colors that slowly slide into each other, with an optional glossy sheen.",
  category: "backgrounds",
  tags: ["gradient", "animated gradient", "flowing", "sheen", "colorful", "background", "hero", "animated", "creative"],
  version: "1.0.0",

  dependencies: [],
  styling: "tailwind",
  clientComponent: true,

  component: FlowingGradient,
  defaults: flowingGradientDefaults,

  schema: z
    .object({
      heading: z.string().max(40),
      subheading: z.string().max(80),
      colorA: hexColor,
      colorB: hexColor,
      colorC: hexColor,
      colorD: hexColor,
      headingColor: hexColor,
      angle: z.number().int().min(0).max(360),
      sheen: z.boolean(),
      animate: z.boolean(),
      speed: z.number().int().min(4).max(40),
      height: z.number().int().min(200).max(640),
      borderRadius: z.number().int().min(0).max(32),
    })
    .strict(),

  controls: [
    { key: "heading", label: "Heading", type: "text", group: "Content", description: "Replaced by children in your app." },
    { key: "subheading", label: "Subheading", type: "text", group: "Content" },
    { key: "colorA", label: "Color 1", type: "color", group: "Gradient" },
    { key: "colorB", label: "Color 2", type: "color", group: "Gradient" },
    { key: "colorC", label: "Color 3", type: "color", group: "Gradient" },
    { key: "colorD", label: "Color 4", type: "color", group: "Gradient" },
    { key: "angle", label: "Angle", type: "slider", group: "Gradient", min: 0, max: 360, step: 5, unit: "°" },
    { key: "sheen", label: "Glossy Sheen", type: "boolean", group: "Gradient" },
    { key: "headingColor", label: "Text Color", type: "color", group: "Appearance" },
    { key: "animate", label: "Animate", type: "boolean", group: "Animation" },
    { key: "speed", label: "Cycle Length", type: "slider", group: "Animation", min: 4, max: 40, step: 1, unit: "s", visibleWhen: { key: "animate", equals: true } },
    { key: "height", label: "Min Height", type: "slider", group: "Layout & Spacing", min: 200, max: 640, step: 10, unit: "px" },
    { key: "borderRadius", label: "Border Radius", type: "slider", group: "Shape", min: 0, max: 32, step: 1, unit: "px" },
  ],

  contrastPairs: [
    { label: "Text on color 1", foreground: "headingColor", background: "colorA", kind: "large-text" },
    { label: "Text on color 2", foreground: "headingColor", background: "colorB", kind: "large-text" },
    { label: "Text on color 3", foreground: "headingColor", background: "colorC", kind: "large-text" },
    { label: "Text on color 4", foreground: "headingColor", background: "colorD", kind: "large-text" },
  ],

  brand: { borderRadius: "radius" },

  presets: [
    { id: "electric", name: "Electric", values: { colorA: "#4F46E5", colorB: "#7C3AED", colorC: "#DB2777", colorD: "#0369A1", headingColor: "#FFFFFF" } },
    { id: "sunset", name: "Sunset", values: { colorA: "#C2410C", colorB: "#BE123C", colorC: "#7E22CE", colorD: "#B45309", headingColor: "#FFFFFF" } },
    { id: "forest", name: "Forest", values: { colorA: "#047857", colorB: "#0F766E", colorC: "#15803D", colorD: "#1E40AF", headingColor: "#FFFFFF" } },
    { id: "sorbet", name: "Sorbet", values: { colorA: "#FECDD3", colorB: "#FDE68A", colorC: "#BBF7D0", colorD: "#BAE6FD", headingColor: "#1F2937" } },
  ],
};
