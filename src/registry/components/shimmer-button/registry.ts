import { z } from "zod";

import type { ComponentDefinition } from "../../types";

import {
  ShimmerButton,
  shimmerButtonDefaults,
  type ShimmerButtonConfig,
} from "./component";

const hexColor = z.string().regex(/^#[0-9a-fA-F]{6}$/);

export const shimmerButton: ComponentDefinition<ShimmerButtonConfig> = {
  id: "shimmer-button",
  name: "Shimmer Button",
  description: "A button with a light sweep that loops across its surface.",
  category: "buttons",
  tags: ["button", "shimmer", "animated", "cta"],
  version: "1.0.0",

  dependencies: [],
  styling: "tailwind",
  clientComponent: true,

  component: ShimmerButton,
  defaults: shimmerButtonDefaults,

  schema: z
    .object({
      label: z.string().max(60),
      backgroundColor: hexColor,
      textColor: hexColor,
      shimmerColor: hexColor,
      duration: z.number().int().min(1000).max(6000),
      borderRadius: z.number().int().min(0).max(32),
      paddingX: z.number().int().min(8).max(64),
      paddingY: z.number().int().min(4).max(32),
      fontSize: z.number().int().min(12).max(24),
    })
    .strict(),

  controls: [
    { key: "label", label: "Button Text", type: "text", group: "Content" },
    { key: "backgroundColor", label: "Background", type: "color", group: "Appearance" },
    { key: "textColor", label: "Text Color", type: "color", group: "Appearance" },
    { key: "shimmerColor", label: "Shimmer Color", type: "color", group: "Appearance" },
    { key: "duration", label: "Sweep Duration", type: "slider", group: "Animation", min: 1000, max: 6000, step: 100, unit: "ms" },
    { key: "borderRadius", label: "Border Radius", type: "slider", group: "Shape", min: 0, max: 32, step: 1, unit: "px" },
    { key: "paddingX", label: "Horizontal Padding", type: "slider", group: "Layout & Spacing", min: 8, max: 64, step: 1, unit: "px" },
    { key: "paddingY", label: "Vertical Padding", type: "slider", group: "Layout & Spacing", min: 4, max: 32, step: 1, unit: "px" },
    { key: "fontSize", label: "Font Size", type: "slider", group: "Typography", min: 12, max: 24, step: 1, unit: "px" },
  ],

  contrastPairs: [
    { label: "Text on button", foreground: "textColor", background: "backgroundColor" },
  ],

  brand: { backgroundColor: "primary", textColor: "onPrimary", borderRadius: "radius" },

  presets: [
    { id: "ink", name: "Ink", values: { backgroundColor: "#0C0A09", textColor: "#FFFFFF", shimmerColor: "#FFFFFF" } },
    { id: "violet", name: "Violet", values: { backgroundColor: "#5B21B6", textColor: "#FFFFFF", shimmerColor: "#DDD6FE" } },
    { id: "gold", name: "Gold", values: { backgroundColor: "#78350F", textColor: "#FEF3C7", shimmerColor: "#FCD34D" } },
    { id: "light", name: "Light", values: { backgroundColor: "#FFFFFF", textColor: "#0C0A09", shimmerColor: "#A78BFA" } },
  ],
};
