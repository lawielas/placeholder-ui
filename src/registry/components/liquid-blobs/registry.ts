import { z } from "zod";

import { hexColor } from "../../shared/schema";
import type { ComponentDefinition } from "../../types";

import { LiquidBlobs, liquidBlobsDefaults, type LiquidBlobsConfig } from "./component";

export const liquidBlobs: ComponentDefinition<LiquidBlobsConfig> = {
  id: "liquid-blobs",
  name: "Liquid Blobs",
  description: "Gooey blobs of color that merge and split like a lava lamp.",
  category: "backgrounds",
  tags: ["liquid", "blob", "gooey", "lava lamp", "metaball", "svg", "background", "animated", "creative"],
  version: "1.0.0",

  dependencies: [],
  styling: "tailwind",
  clientComponent: true,

  component: LiquidBlobs,
  defaults: liquidBlobsDefaults,

  schema: z
    .object({
      heading: z.string().max(40),
      subheading: z.string().max(80),
      baseColor: hexColor,
      headingColor: hexColor,
      colorA: hexColor,
      colorB: hexColor,
      blobCount: z.number().int().min(3).max(10),
      gooeyness: z.number().int().min(6).max(20),
      pools: z.boolean(),
      animate: z.boolean(),
      speed: z.number().int().min(6).max(40),
      height: z.number().int().min(240).max(640),
      borderRadius: z.number().int().min(0).max(32),
    })
    .strict(),

  controls: [
    { key: "heading", label: "Heading", type: "text", group: "Content", description: "Replaced by children in your app." },
    { key: "subheading", label: "Subheading", type: "text", group: "Content" },
    { key: "colorA", label: "Blob Color 1", type: "color", group: "Blobs" },
    { key: "colorB", label: "Blob Color 2", type: "color", group: "Blobs" },
    { key: "blobCount", label: "Blobs", type: "slider", group: "Blobs", min: 3, max: 10, step: 1 },
    { key: "gooeyness", label: "Gooeyness", type: "slider", group: "Blobs", min: 6, max: 20, step: 1 },
    { key: "pools", label: "Top and Bottom Pools", type: "boolean", group: "Blobs" },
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
    { id: "lava", name: "Lava", values: { baseColor: "#1E0B2E", headingColor: "#FFFFFF", colorA: "#FB7185", colorB: "#8B5CF6" } },
    { id: "slime", name: "Slime", values: { baseColor: "#04150D", headingColor: "#ECFDF5", colorA: "#A3E635", colorB: "#10B981" } },
    { id: "honey", name: "Honey", values: { baseColor: "#1C1003", headingColor: "#FFFBEB", colorA: "#FCD34D", colorB: "#EA580C" } },
    { id: "milk", name: "Milk", values: { baseColor: "#F8FAFC", headingColor: "#1E1B4B", colorA: "#C7D2FE", colorB: "#FBCFE8" } },
  ],
};
