import { z } from "zod";

import type { ComponentDefinition } from "../../types";

import { FlipCard, flipCardDefaults, type FlipCardConfig } from "./component";

const hexColor = z.string().regex(/^#[0-9a-fA-F]{6}$/);

export const flipCard: ComponentDefinition<FlipCardConfig> = {
  id: "flip-card",
  name: "Flip Card",
  description: "A card that flips in 3D to reveal its back, on click or hover.",
  category: "cards",
  tags: ["card", "flip", "3d", "rotate", "pricing", "reveal", "animated", "creative"],
  version: "1.0.0",

  dependencies: [],
  styling: "tailwind",
  clientComponent: true,

  component: FlipCard,
  defaults: flipCardDefaults,

  schema: z
    .object({
      frontEyebrow: z.string().max(40),
      frontTitle: z.string().trim().min(1, "The front needs a title.").max(60),
      frontText: z.string().max(200),
      backTitle: z.string().trim().min(1, "The back needs a title.").max(60),
      backText: z.string().max(300),
      flipLabel: z.string().trim().min(1, "The flip button needs a label.").max(40),
      backLabel: z.string().trim().min(1, "The back button needs a label.").max(40),
      trigger: z.enum(["click", "hover"]),
      axis: z.enum(["y", "x"]),
      duration: z.number().int().min(200).max(1500),
      width: z.number().int().min(220).max(480),
      minHeight: z.number().int().min(160).max(420),
      frontColor: hexColor,
      frontTextColor: hexColor,
      backColor: hexColor,
      backTextColor: hexColor,
      borderRadius: z.number().int().min(0).max(32),
    })
    .strict(),

  controls: [
    { key: "frontEyebrow", label: "Front Eyebrow", type: "text", group: "Front" },
    { key: "frontTitle", label: "Front Title", type: "text", group: "Front" },
    { key: "frontText", label: "Front Text", type: "text", multiline: true, group: "Front" },
    { key: "flipLabel", label: "Flip Button", type: "text", group: "Front" },
    { key: "backTitle", label: "Back Title", type: "text", group: "Back" },
    { key: "backText", label: "Back Text", type: "text", multiline: true, group: "Back" },
    { key: "backLabel", label: "Return Button", type: "text", group: "Back" },
    {
      key: "trigger",
      label: "Flip On",
      type: "select",
      group: "Animation",
      description: "Hover also keeps the buttons, so keyboard and touch work.",
      options: [
        { label: "Click", value: "click" },
        { label: "Hover", value: "hover" },
      ],
    },
    {
      key: "axis",
      label: "Flip Direction",
      type: "select",
      group: "Animation",
      options: [
        { label: "Sideways", value: "y" },
        { label: "Up and over", value: "x" },
      ],
    },
    { key: "duration", label: "Duration", type: "slider", group: "Animation", min: 200, max: 1500, step: 50, unit: "ms" },
    { key: "frontColor", label: "Front Background", type: "color", group: "Appearance" },
    { key: "frontTextColor", label: "Front Text", type: "color", group: "Appearance" },
    { key: "backColor", label: "Back Background", type: "color", group: "Appearance" },
    { key: "backTextColor", label: "Back Text", type: "color", group: "Appearance" },
    { key: "width", label: "Width", type: "slider", group: "Layout & Spacing", min: 220, max: 480, step: 10, unit: "px" },
    { key: "minHeight", label: "Minimum Height", type: "slider", group: "Layout & Spacing", min: 160, max: 420, step: 10, unit: "px" },
    { key: "borderRadius", label: "Border Radius", type: "slider", group: "Shape", min: 0, max: 32, step: 1, unit: "px" },
  ],

  contrastPairs: [
    { label: "Front text", foreground: "frontTextColor", background: "frontColor" },
    { label: "Back text", foreground: "backTextColor", background: "backColor" },
  ],

  brand: { frontColor: "primary", frontTextColor: "onPrimary", backColor: "surface", backTextColor: "text", borderRadius: "radius" },

  presets: [
    { id: "violet", name: "Violet", values: { frontColor: "#4C1D95", frontTextColor: "#FFFFFF", backColor: "#FFFFFF", backTextColor: "#1C1917" } },
    { id: "ocean", name: "Ocean", values: { frontColor: "#0C4A6E", frontTextColor: "#FFFFFF", backColor: "#E0F2FE", backTextColor: "#0C4A6E", axis: "x" } },
    { id: "ink", name: "Ink", values: { frontColor: "#0C0A09", frontTextColor: "#FAFAF9", backColor: "#FEF3C7", backTextColor: "#1C1917", borderRadius: 8 } },
    { id: "hover", name: "Hover flip", values: { trigger: "hover", duration: 600 } },
  ],
};
