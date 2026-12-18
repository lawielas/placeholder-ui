import { z } from "zod";

import type { ComponentDefinition } from "../../types";

import { GridPattern, gridPatternDefaults, type GridPatternConfig } from "./component";

const hexColor = z.string().regex(/^#[0-9a-fA-F]{6}$/);

export const gridPattern: ComponentDefinition<GridPatternConfig> = {
  id: "grid-pattern",
  name: "Grid Pattern",
  description: "A fading line grid with cells that softly pulse.",
  category: "backgrounds",
  tags: ["background", "grid", "pattern", "lines", "hero", "creative"],
  version: "1.0.0",

  dependencies: [],
  styling: "tailwind",
  clientComponent: true,

  component: GridPattern,
  defaults: gridPatternDefaults,

  schema: z
    .object({
      heading: z.string().max(40),
      subheading: z.string().max(80),
      backgroundColor: hexColor,
      lineColor: hexColor,
      headingColor: hexColor,
      cellSize: z.number().int().min(16).max(96),
      lineWidth: z.number().int().min(1).max(3),
      fade: z.boolean(),
      highlightCells: z.boolean(),
      highlightColor: hexColor,
      highlightCount: z.number().int().min(2).max(40),
      height: z.number().int().min(200).max(640),
      borderRadius: z.number().int().min(0).max(32),
    })
    .strict(),

  controls: [
    { key: "heading", label: "Heading", type: "text", group: "Content", description: "Replaced by children in your app." },
    { key: "subheading", label: "Subheading", type: "text", group: "Content" },
    { key: "cellSize", label: "Cell Size", type: "slider", group: "Pattern", min: 16, max: 96, step: 2, unit: "px" },
    { key: "lineWidth", label: "Line Width", type: "slider", group: "Pattern", min: 1, max: 3, step: 1, unit: "px" },
    { key: "fade", label: "Fade Edges", type: "boolean", group: "Pattern" },
    { key: "highlightCells", label: "Pulsing Cells", type: "boolean", group: "Pattern" },
    { key: "highlightCount", label: "Cell Count", type: "slider", group: "Pattern", min: 2, max: 40, step: 1, visibleWhen: { key: "highlightCells", equals: true } },
    { key: "highlightColor", label: "Cell Color", type: "color", group: "Appearance", visibleWhen: { key: "highlightCells", equals: true } },
    { key: "backgroundColor", label: "Background", type: "color", group: "Appearance" },
    { key: "lineColor", label: "Line Color", type: "color", group: "Appearance" },
    { key: "headingColor", label: "Text Color", type: "color", group: "Appearance" },
    { key: "height", label: "Min Height", type: "slider", group: "Layout & Spacing", min: 200, max: 640, step: 10, unit: "px" },
    { key: "borderRadius", label: "Border Radius", type: "slider", group: "Shape", min: 0, max: 32, step: 1, unit: "px" },
  ],

  contrastPairs: [
    { label: "Text on background", foreground: "headingColor", background: "backgroundColor", kind: "large-text" },
  ],

  brand: { backgroundColor: "surface", headingColor: "text", highlightColor: "primary", borderRadius: "radius" },

  presets: [
    { id: "paper", name: "Paper", values: { backgroundColor: "#FFFFFF", lineColor: "#E7E5E4", headingColor: "#0C0A09", highlightColor: "#8B5CF6" } },
    { id: "blueprint", name: "Blueprint", values: { backgroundColor: "#0B3A75", lineColor: "#1D5AA8", headingColor: "#F0F9FF", highlightColor: "#7DD3FC" } },
    { id: "terminal", name: "Terminal", values: { backgroundColor: "#050A06", lineColor: "#14301B", headingColor: "#DCFCE7", highlightColor: "#22C55E", cellSize: 28 } },
    { id: "midnight", name: "Midnight", values: { backgroundColor: "#09090B", lineColor: "#27272A", headingColor: "#FAFAFA", highlightColor: "#A78BFA" } },
  ],
};
