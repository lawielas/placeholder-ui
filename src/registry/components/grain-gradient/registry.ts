import { z } from "zod";

import type { ComponentDefinition } from "../../types";

import { GrainGradient, grainGradientDefaults, type GrainGradientConfig } from "./component";

const hexColor = z.string().regex(/^#[0-9a-fA-F]{6}$/);

export const grainGradient: ComponentDefinition<GrainGradientConfig> = {
  id: "grain-gradient",
  name: "Grain Gradient",
  description: "A gradient with a tactile film-grain texture, made with pure CSS and SVG.",
  category: "backgrounds",
  tags: ["background", "gradient", "grain", "noise", "texture", "hero", "creative"],
  version: "1.0.0",

  dependencies: [],
  styling: "tailwind",
  clientComponent: false,

  component: GrainGradient,
  defaults: grainGradientDefaults,

  schema: z
    .object({
      heading: z.string().max(40),
      subheading: z.string().max(80),
      colorFrom: hexColor,
      colorVia: hexColor,
      colorTo: hexColor,
      type: z.enum(["linear", "radial"]),
      angle: z.number().int().min(0).max(360),
      grain: z.number().int().min(0).max(100),
      grainSize: z.enum(["fine", "medium", "coarse"]),
      headingColor: hexColor,
      height: z.number().int().min(200).max(640),
      borderRadius: z.number().int().min(0).max(32),
    })
    .strict(),

  controls: [
    { key: "heading", label: "Heading", type: "text", group: "Content", description: "Replaced by children in your app." },
    { key: "subheading", label: "Subheading", type: "text", group: "Content" },
    { key: "colorFrom", label: "Start Color", type: "color", group: "Gradient" },
    { key: "colorVia", label: "Middle Color", type: "color", group: "Gradient" },
    { key: "colorTo", label: "End Color", type: "color", group: "Gradient" },
    {
      key: "type",
      label: "Type",
      type: "select",
      group: "Gradient",
      options: [
        { label: "Linear", value: "linear" },
        { label: "Radial", value: "radial" },
      ],
    },
    { key: "angle", label: "Angle", type: "slider", group: "Gradient", min: 0, max: 360, step: 1, unit: "°", visibleWhen: { key: "type", equals: "linear" } },
    { key: "grain", label: "Grain Strength", type: "slider", group: "Texture", min: 0, max: 100, step: 1, unit: "%" },
    {
      key: "grainSize",
      label: "Grain Size",
      type: "select",
      group: "Texture",
      options: [
        { label: "Fine", value: "fine" },
        { label: "Medium", value: "medium" },
        { label: "Coarse", value: "coarse" },
      ],
    },
    { key: "headingColor", label: "Text Color", type: "color", group: "Appearance" },
    { key: "height", label: "Min Height", type: "slider", group: "Layout & Spacing", min: 200, max: 640, step: 10, unit: "px" },
    { key: "borderRadius", label: "Border Radius", type: "slider", group: "Shape", min: 0, max: 32, step: 1, unit: "px" },
  ],

  contrastPairs: [
    { label: "Text on start color", foreground: "headingColor", background: "colorFrom", kind: "large-text" },
    { label: "Text on middle color", foreground: "headingColor", background: "colorVia", kind: "large-text" },
    { label: "Text on end color", foreground: "headingColor", background: "colorTo", kind: "large-text" },
  ],

  brand: { borderRadius: "radius" },

  presets: [
    { id: "sunset", name: "Sunset", values: { colorFrom: "#EA580C", colorVia: "#DB2777", colorTo: "#6D28D9", headingColor: "#FFFFFF" } },
    { id: "ocean", name: "Ocean", values: { colorFrom: "#0369A1", colorVia: "#0E7490", colorTo: "#1D4ED8", headingColor: "#FFFFFF" } },
    { id: "peach", name: "Peach", values: { colorFrom: "#FDBA74", colorVia: "#FDA4AF", colorTo: "#FDE68A", headingColor: "#431407", type: "radial" } },
    { id: "graphite", name: "Graphite", values: { colorFrom: "#18181B", colorVia: "#3F3F46", colorTo: "#27272A", headingColor: "#FFFFFF", grain: 60, grainSize: "coarse" } },
  ],
};
