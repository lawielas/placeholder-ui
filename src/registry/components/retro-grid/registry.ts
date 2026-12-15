import { z } from "zod";

import type { ComponentDefinition } from "../../types";

import { RetroGrid, retroGridDefaults, type RetroGridConfig } from "./component";

const hexColor = z.string().regex(/^#[0-9a-fA-F]{6}$/);

export const retroGrid: ComponentDefinition<RetroGridConfig> = {
  id: "retro-grid",
  name: "Retro Grid",
  description: "A synthwave floor grid rolling toward a striped sun.",
  category: "backgrounds",
  tags: ["background", "retro", "synthwave", "grid", "80s", "perspective", "animated", "creative"],
  version: "1.0.0",

  dependencies: [],
  styling: "tailwind",
  clientComponent: true,

  component: RetroGrid,
  defaults: retroGridDefaults,

  schema: z
    .object({
      heading: z.string().max(40),
      subheading: z.string().max(80),
      skyTop: hexColor,
      skyBottom: hexColor,
      gridColor: hexColor,
      headingColor: hexColor,
      sun: z.boolean(),
      sunTop: hexColor,
      sunBottom: hexColor,
      angle: z.number().int().min(40).max(82),
      cellSize: z.number().int().min(24).max(120),
      speed: z.number().int().min(300).max(5000),
      animate: z.boolean(),
      height: z.number().int().min(240).max(640),
      borderRadius: z.number().int().min(0).max(32),
    })
    .strict(),

  controls: [
    { key: "heading", label: "Heading", type: "text", group: "Content", description: "Replaced by children in your app." },
    { key: "subheading", label: "Subheading", type: "text", group: "Content" },
    { key: "gridColor", label: "Grid Color", type: "color", group: "Grid" },
    { key: "angle", label: "Floor Tilt", type: "slider", group: "Grid", min: 40, max: 82, step: 1, unit: "°" },
    { key: "cellSize", label: "Cell Size", type: "slider", group: "Grid", min: 24, max: 120, step: 2, unit: "px" },
    { key: "sun", label: "Sun", type: "boolean", group: "Sun" },
    { key: "sunTop", label: "Sun Top", type: "color", group: "Sun", visibleWhen: { key: "sun", equals: true } },
    { key: "sunBottom", label: "Sun Bottom", type: "color", group: "Sun", visibleWhen: { key: "sun", equals: true } },
    { key: "skyTop", label: "Sky Top", type: "color", group: "Appearance" },
    { key: "skyBottom", label: "Horizon", type: "color", group: "Appearance" },
    { key: "headingColor", label: "Text Color", type: "color", group: "Appearance" },
    { key: "animate", label: "Animate", type: "boolean", group: "Animation" },
    { key: "speed", label: "Time per Cell", type: "slider", group: "Animation", min: 300, max: 5000, step: 100, unit: "ms", visibleWhen: { key: "animate", equals: true } },
    { key: "height", label: "Min Height", type: "slider", group: "Layout & Spacing", min: 240, max: 640, step: 10, unit: "px" },
    { key: "borderRadius", label: "Border Radius", type: "slider", group: "Shape", min: 0, max: 32, step: 1, unit: "px" },
  ],

  contrastPairs: [
    { label: "Text on sky", foreground: "headingColor", background: "skyTop", kind: "large-text" },
  ],

  presets: [
    { id: "synthwave", name: "Synthwave", values: { skyTop: "#0B0221", skyBottom: "#4C1D95", gridColor: "#F0ABFC", sunTop: "#FDE047", sunBottom: "#F43F5E" } },
    { id: "tron", name: "Neon cyan", values: { skyTop: "#00060F", skyBottom: "#0C4A6E", gridColor: "#22D3EE", sun: false } },
    { id: "vapor", name: "Vapor", values: { skyTop: "#1A0B2E", skyBottom: "#BE185D", gridColor: "#FDE68A", sunTop: "#FEF3C7", sunBottom: "#FB7185" } },
    { id: "matrix", name: "Matrix", values: { skyTop: "#010A03", skyBottom: "#14532D", gridColor: "#4ADE80", sun: false, speed: 700 } },
  ],
};
