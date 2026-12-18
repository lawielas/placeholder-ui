import { z } from "zod";

import type { ComponentDefinition } from "../../types";

import { RippleButton, rippleButtonDefaults, type RippleButtonConfig } from "./component";

const hexColor = z.string().regex(/^#[0-9a-fA-F]{6}$/);

export const rippleButton: ComponentDefinition<RippleButtonConfig> = {
  id: "ripple-button",
  name: "Ripple Button",
  description: "An ink ripple spreads from exactly where you click.",
  category: "buttons",
  tags: ["button", "ripple", "material", "click", "feedback", "creative"],
  version: "1.0.0",

  dependencies: [],
  styling: "tailwind",
  clientComponent: true,

  component: RippleButton,
  defaults: rippleButtonDefaults,

  schema: z
    .object({
      label: z.string().max(40),
      backgroundColor: hexColor,
      textColor: hexColor,
      rippleColor: hexColor,
      rippleOpacity: z.number().int().min(10).max(70),
      duration: z.number().int().min(250).max(1500),
      borderRadius: z.number().int().min(0).max(32),
      paddingX: z.number().int().min(12).max(64),
      paddingY: z.number().int().min(6).max(32),
      fontSize: z.number().int().min(12).max(24),
    })
    .strict(),

  controls: [
    { key: "label", label: "Button Text", type: "text", group: "Content" },
    { key: "backgroundColor", label: "Background", type: "color", group: "Appearance" },
    { key: "textColor", label: "Text Color", type: "color", group: "Appearance" },
    { key: "rippleColor", label: "Ripple Color", type: "color", group: "Ripple" },
    { key: "rippleOpacity", label: "Ripple Strength", type: "slider", group: "Ripple", min: 10, max: 70, step: 1, unit: "%" },
    { key: "duration", label: "Ripple Duration", type: "slider", group: "Ripple", min: 250, max: 1500, step: 50, unit: "ms" },
    { key: "borderRadius", label: "Border Radius", type: "slider", group: "Shape", min: 0, max: 32, step: 1, unit: "px" },
    { key: "paddingX", label: "Horizontal Padding", type: "slider", group: "Layout & Spacing", min: 12, max: 64, step: 1, unit: "px" },
    { key: "paddingY", label: "Vertical Padding", type: "slider", group: "Layout & Spacing", min: 6, max: 32, step: 1, unit: "px" },
    { key: "fontSize", label: "Font Size", type: "slider", group: "Typography", min: 12, max: 24, step: 1, unit: "px" },
  ],

  contrastPairs: [{ label: "Text on button", foreground: "textColor", background: "backgroundColor" }],

  brand: { backgroundColor: "primary", textColor: "onPrimary", borderRadius: "radius" },

  presets: [
    { id: "indigo", name: "Indigo", values: { backgroundColor: "#4F46E5", textColor: "#FFFFFF", rippleColor: "#FFFFFF" } },
    { id: "light", name: "Light", values: { backgroundColor: "#F4F4F5", textColor: "#18181B", rippleColor: "#6366F1", rippleOpacity: 25 } },
    { id: "rose", name: "Rose", values: { backgroundColor: "#BE123C", textColor: "#FFFFFF", rippleColor: "#FECDD3" } },
    { id: "slow", name: "Slow wave", values: { duration: 1200, rippleOpacity: 45 } },
  ],
};
