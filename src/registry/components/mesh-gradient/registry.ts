import { z } from "zod";

import type { ComponentDefinition } from "../../types";

import { MeshGradient, meshGradientDefaults, type MeshGradientConfig } from "./component";

const hexColor = z.string().regex(/^#[0-9a-fA-F]{6}$/);

export const meshGradient: ComponentDefinition<MeshGradientConfig> = {
  id: "mesh-gradient",
  name: "Mesh Gradient",
  description: "Four colors melting into a slowly flowing mesh.",
  category: "backgrounds",
  tags: ["background", "mesh", "gradient", "colorful", "hero", "animated", "creative"],
  version: "1.0.0",

  dependencies: [],
  styling: "tailwind",
  clientComponent: true,

  component: MeshGradient,
  defaults: meshGradientDefaults,

  schema: z
    .object({
      heading: z.string().max(40),
      subheading: z.string().max(80),
      colorA: hexColor,
      colorB: hexColor,
      colorC: hexColor,
      colorD: hexColor,
      baseColor: hexColor,
      headingColor: hexColor,
      scrim: z.number().int().min(0).max(70),
      animate: z.boolean(),
      speed: z.number().int().min(6).max(60),
      height: z.number().int().min(200).max(640),
      borderRadius: z.number().int().min(0).max(32),
    })
    .strict(),

  controls: [
    { key: "heading", label: "Heading", type: "text", group: "Content", description: "Replaced by children in your app." },
    { key: "subheading", label: "Subheading", type: "text", group: "Content" },
    { key: "colorA", label: "Top Left", type: "color", group: "Mesh" },
    { key: "colorB", label: "Top Right", type: "color", group: "Mesh" },
    { key: "colorC", label: "Bottom Right", type: "color", group: "Mesh" },
    { key: "colorD", label: "Bottom Left", type: "color", group: "Mesh" },
    { key: "baseColor", label: "Base Color", type: "color", group: "Appearance" },
    { key: "headingColor", label: "Text Color", type: "color", group: "Appearance" },
    { key: "scrim", label: "Text Scrim", type: "slider", group: "Appearance", min: 0, max: 70, step: 1, unit: "%", description: "Tints the mesh with the base color so text stays readable." },
    { key: "animate", label: "Animate", type: "boolean", group: "Animation" },
    { key: "speed", label: "Cycle Length", type: "slider", group: "Animation", min: 6, max: 60, step: 1, unit: "s", visibleWhen: { key: "animate", equals: true } },
    { key: "height", label: "Min Height", type: "slider", group: "Layout & Spacing", min: 200, max: 640, step: 10, unit: "px" },
    { key: "borderRadius", label: "Border Radius", type: "slider", group: "Shape", min: 0, max: 32, step: 1, unit: "px" },
  ],

  contrastPairs: [
    { label: "Text on base", foreground: "headingColor", background: "baseColor", kind: "large-text" },
  ],

  brand: { borderRadius: "radius" },

  presets: [
    { id: "candy", name: "Candy", values: { colorA: "#F472B6", colorB: "#818CF8", colorC: "#22D3EE", colorD: "#FBBF24", baseColor: "#1E1B4B" } },
    { id: "ocean", name: "Ocean", values: { colorA: "#0EA5E9", colorB: "#14B8A6", colorC: "#6366F1", colorD: "#0284C7", baseColor: "#082F49" } },
    { id: "peach", name: "Peach", values: { colorA: "#FDBA74", colorB: "#FDA4AF", colorC: "#FCD34D", colorD: "#F9A8D4", baseColor: "#FFF7ED", headingColor: "#431407", scrim: 30 } },
    { id: "forest", name: "Forest", values: { colorA: "#4ADE80", colorB: "#2DD4BF", colorC: "#A3E635", colorD: "#15803D", baseColor: "#052E16" } },
  ],
};
