import { z } from "zod";

import { hexColor } from "../../shared/schema";
import type { ComponentDefinition } from "../../types";

import {
  PatternBackground,
  patternBackgroundDefaults,
  type PatternBackgroundConfig,
} from "./component";

export const patternBackground: ComponentDefinition<PatternBackgroundConfig> = {
  id: "pattern-background",
  name: "Pattern Background",
  description: "Stripes, checks, zigzags, waves and more, from one tiny SVG tile. Can fade out and drift.",
  category: "backgrounds",
  tags: ["pattern", "stripes", "checks", "zigzag", "waves", "geometric", "texture", "svg", "background", "creative"],
  version: "1.0.0",

  dependencies: [],
  styling: "tailwind",
  clientComponent: true,

  component: PatternBackground,
  defaults: patternBackgroundDefaults,

  schema: z
    .object({
      heading: z.string().max(40),
      subheading: z.string().max(80),
      pattern: z.enum(["stripes", "checks", "zigzag", "waves", "plus", "triangles", "rings"]),
      baseColor: hexColor,
      patternColor: hexColor,
      headingColor: hexColor,
      size: z.number().int().min(12).max(96),
      thickness: z.number().int().min(1).max(8),
      opacity: z.number().int().min(5).max(100),
      fade: z.boolean(),
      animate: z.boolean(),
      speed: z.number().int().min(1).max(20),
      height: z.number().int().min(200).max(640),
      borderRadius: z.number().int().min(0).max(32),
    })
    .strict(),

  controls: [
    { key: "heading", label: "Heading", type: "text", group: "Content", description: "Replaced by children in your app." },
    { key: "subheading", label: "Subheading", type: "text", group: "Content" },
    {
      key: "pattern",
      label: "Pattern",
      type: "select",
      group: "Pattern",
      options: [
        { label: "Stripes", value: "stripes" },
        { label: "Checks", value: "checks" },
        { label: "Zigzag", value: "zigzag" },
        { label: "Waves", value: "waves" },
        { label: "Plus signs", value: "plus" },
        { label: "Triangles", value: "triangles" },
        { label: "Rings", value: "rings" },
      ],
    },
    { key: "patternColor", label: "Pattern Color", type: "color", group: "Pattern" },
    { key: "size", label: "Tile Size", type: "slider", group: "Pattern", min: 12, max: 96, step: 2, unit: "px" },
    { key: "thickness", label: "Line Width", type: "slider", group: "Pattern", min: 1, max: 8, step: 1, unit: "px" },
    { key: "opacity", label: "Strength", type: "slider", group: "Pattern", min: 5, max: 100, step: 1, unit: "%" },
    { key: "fade", label: "Fade Edges", type: "boolean", group: "Pattern" },
    { key: "baseColor", label: "Background", type: "color", group: "Appearance" },
    { key: "headingColor", label: "Text Color", type: "color", group: "Appearance" },
    { key: "animate", label: "Drift", type: "boolean", group: "Animation" },
    { key: "speed", label: "Seconds per Tile", type: "slider", group: "Animation", min: 1, max: 20, step: 1, unit: "s", visibleWhen: { key: "animate", equals: true } },
    { key: "height", label: "Min Height", type: "slider", group: "Layout & Spacing", min: 200, max: 640, step: 10, unit: "px" },
    { key: "borderRadius", label: "Border Radius", type: "slider", group: "Shape", min: 0, max: 32, step: 1, unit: "px" },
  ],

  contrastPairs: [
    { label: "Text on background", foreground: "headingColor", background: "baseColor", kind: "large-text" },
  ],

  brand: { borderRadius: "radius" },

  presets: [
    { id: "apricot", name: "Apricot", group: "Theme", values: { baseColor: "#FFF7ED", patternColor: "#FB923C", headingColor: "#431407" } },
    { id: "mint", name: "Mint", group: "Theme", values: { baseColor: "#ECFDF5", patternColor: "#34D399", headingColor: "#022C22" } },
    { id: "ink", name: "Ink", group: "Theme", values: { baseColor: "#0F172A", patternColor: "#475569", headingColor: "#F8FAFC" } },
    { id: "bubblegum", name: "Bubblegum", group: "Theme", values: { baseColor: "#FDF2F8", patternColor: "#F472B6", headingColor: "#500724" } },
    { id: "awning", name: "Awning", group: "Pattern", values: { pattern: "stripes", size: 40, thickness: 8, opacity: 25 } },
    { id: "picnic", name: "Picnic", group: "Pattern", values: { pattern: "checks", size: 48, thickness: 2, opacity: 18 } },
    { id: "confetti", name: "Confetti", group: "Pattern", values: { pattern: "plus", size: 28, thickness: 2, opacity: 55 } },
    { id: "ocean", name: "Ocean", group: "Pattern", values: { pattern: "waves", size: 36, thickness: 2, opacity: 45 } },
  ],
};
