import { z } from "zod";

import type { ComponentDefinition } from "../../types";

import {
  GradientButton,
  gradientButtonDefaults,
  type GradientButtonConfig,
} from "./component";

const hexColor = z.string().regex(/^#[0-9a-fA-F]{6}$/);

export const gradientButton: ComponentDefinition<
  GradientButtonConfig
> = {
  id: "gradient-button",
  name: "Gradient Button",
  description: "A customizable two-color gradient button.",
  category: "buttons",
  tags: ["gradient", "button", "minimal"],
  version: "1.0.0",

  dependencies: [],
  styling: "tailwind",
  clientComponent: false,

  component: GradientButton,
  defaults: gradientButtonDefaults,

  schema: z.object({
    label: z.string().max(80),
    gradientFrom: hexColor,
    gradientTo: hexColor,
    gradientAngle: z.number().int().min(0).max(360),
    textColor: hexColor,
    borderRadius: z.number().int().min(0).max(50),
    paddingX: z.number().int().min(8).max(64),
    paddingY: z.number().int().min(4).max(32),
    fontSize: z.number().int().min(12).max(24),
    showArrow: z.boolean(),
  }).strict(),

  controls: [
    {
      key: "label",
      label: "Button Text",
      type: "text",
      group: "Content",
    },
    {
      key: "showArrow",
      label: "Show Arrow",
      type: "boolean",
      group: "Content",
    },
    {
      key: "gradientFrom",
      label: "Start Color",
      type: "color",
      group: "Appearance",
    },
    {
      key: "gradientTo",
      label: "End Color",
      type: "color",
      group: "Appearance",
    },
    {
      key: "textColor",
      label: "Text Color",
      type: "color",
      group: "Appearance",
    },
    {
      key: "gradientAngle",
      label: "Gradient Angle",
      type: "slider",
      group: "Appearance",
      min: 0,
      max: 360,
      step: 1,
      unit: "°",
    },
    {
      key: "borderRadius",
      label: "Border Radius",
      type: "slider",
      group: "Shape",
      min: 0,
      max: 50,
      step: 1,
      unit: "px",
    },
    {
      key: "paddingX",
      label: "Horizontal Padding",
      type: "slider",
      group: "Spacing",
      min: 8,
      max: 64,
      step: 1,
      unit: "px",
    },
    {
      key: "paddingY",
      label: "Vertical Padding",
      type: "slider",
      group: "Spacing",
      min: 4,
      max: 32,
      step: 1,
      unit: "px",
    },
    {
      key: "fontSize",
      label: "Font Size",
      type: "slider",
      group: "Typography",
      min: 12,
      max: 24,
      step: 1,
      unit: "px",
    },
  ],

  contrastPairs: [
    { label: "Text on gradient start", foreground: "textColor", background: "gradientFrom" },
    { label: "Text on gradient end", foreground: "textColor", background: "gradientTo" },
  ],

  brand: { borderRadius: "radius" },

  presets: [
    {
      id: "purple",
      name: "Purple",
      values: {
        gradientFrom: "#4338CA",
        gradientTo: "#7E22CE",
      },
    },
    {
      id: "ocean",
      name: "Ocean",
      values: {
        gradientFrom: "#0369A1",
        gradientTo: "#1D4ED8",
      },
    },
    {
      id: "sunset",
      name: "Sunset",
      values: {
        gradientFrom: "#C2410C",
        gradientTo: "#BE185D",
      },
    },
    {
      id: "forest",
      name: "Forest",
      values: {
        gradientFrom: "#047857",
        gradientTo: "#166534",
      },
    },
    {
      id: "midnight",
      name: "Midnight",
      values: {
        gradientFrom: "#18181B",
        gradientTo: "#3F3F46",
      },
    },
  ],
};