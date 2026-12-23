import { z } from "zod";

import { hexColor } from "../../shared/schema";
import type { ComponentDefinition } from "../../types";

import { LightRays, lightRaysDefaults, type LightRaysConfig } from "./component";

export const lightRays: ComponentDefinition<LightRaysConfig> = {
  id: "light-rays",
  name: "Light Rays",
  description: "Soft beams of light fanning out from above and turning slowly.",
  category: "backgrounds",
  tags: ["rays", "beams", "god rays", "light", "sunburst", "conic", "background", "hero", "animated", "creative"],
  version: "1.0.0",

  dependencies: [],
  styling: "tailwind",
  clientComponent: true,

  component: LightRays,
  defaults: lightRaysDefaults,

  schema: z
    .object({
      heading: z.string().max(40),
      subheading: z.string().max(80),
      baseColor: hexColor,
      headingColor: hexColor,
      rayColor: hexColor,
      origin: z.enum(["top", "top-left", "center"]),
      rayCount: z.number().int().min(6).max(40),
      rayWidth: z.number().int().min(10).max(70),
      intensity: z.number().int().min(10).max(90),
      softness: z.number().int().min(0).max(20),
      shimmer: z.boolean(),
      animate: z.boolean(),
      speed: z.number().int().min(20).max(240),
      height: z.number().int().min(240).max(640),
      borderRadius: z.number().int().min(0).max(32),
    })
    .strict(),

  controls: [
    { key: "heading", label: "Heading", type: "text", group: "Content", description: "Replaced by children in your app." },
    { key: "subheading", label: "Subheading", type: "text", group: "Content" },
    {
      key: "origin",
      label: "Light Source",
      type: "select",
      group: "Rays",
      options: [
        { label: "Top", value: "top" },
        { label: "Top left", value: "top-left" },
        { label: "Center", value: "center" },
      ],
    },
    { key: "rayColor", label: "Ray Color", type: "color", group: "Rays" },
    { key: "rayCount", label: "Rays", type: "slider", group: "Rays", min: 6, max: 40, step: 1 },
    { key: "rayWidth", label: "Ray Width", type: "slider", group: "Rays", min: 10, max: 70, step: 1, unit: "%" },
    { key: "intensity", label: "Brightness", type: "slider", group: "Rays", min: 10, max: 90, step: 1, unit: "%" },
    { key: "softness", label: "Softness", type: "slider", group: "Rays", min: 0, max: 20, step: 1, unit: "px" },
    { key: "shimmer", label: "Shimmer", type: "boolean", group: "Rays", description: "A second, fainter set of rays turns the other way." },
    { key: "baseColor", label: "Background", type: "color", group: "Appearance" },
    { key: "headingColor", label: "Text Color", type: "color", group: "Appearance" },
    { key: "animate", label: "Animate", type: "boolean", group: "Animation" },
    { key: "speed", label: "One Turn", type: "slider", group: "Animation", min: 20, max: 240, step: 5, unit: "s", visibleWhen: { key: "animate", equals: true } },
    { key: "height", label: "Min Height", type: "slider", group: "Layout & Spacing", min: 240, max: 640, step: 10, unit: "px" },
    { key: "borderRadius", label: "Border Radius", type: "slider", group: "Shape", min: 0, max: 32, step: 1, unit: "px" },
  ],

  contrastPairs: [
    { label: "Text on background", foreground: "headingColor", background: "baseColor", kind: "large-text" },
  ],

  brand: { borderRadius: "radius" },

  presets: [
    { id: "golden", group: "Theme", name: "Golden Hour", values: { baseColor: "#0A0F1C", headingColor: "#FFFFFF", rayColor: "#FDE68A" } },
    { id: "deep-sea", group: "Theme", name: "Deep Sea", values: { baseColor: "#021627", headingColor: "#E0F2FE", rayColor: "#67E8F9" } },
    { id: "stage", group: "Theme", name: "Stage", values: { baseColor: "#0C0A09", headingColor: "#FAFAF9", rayColor: "#F0ABFC" } },
    { id: "beams", group: "Shape", name: "Beams", values: { origin: "top", rayCount: 16, rayWidth: 35, softness: 6, shimmer: true } },
    { id: "spotlight", group: "Shape", name: "Corner light", values: { origin: "top-left", rayCount: 28, rayWidth: 25, softness: 8, shimmer: true } },
    { id: "sunburst", group: "Shape", name: "Sunburst", values: { origin: "center", rayCount: 24, rayWidth: 50, softness: 1, shimmer: false } },
  ],
};
