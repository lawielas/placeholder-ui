import { z } from "zod";

import type { ComponentDefinition } from "../../types";

import {
  MagneticButton,
  magneticButtonDefaults,
  type MagneticButtonConfig,
} from "./component";

const hexColor = z.string().regex(/^#[0-9a-fA-F]{6}$/);

export const magneticButton: ComponentDefinition<MagneticButtonConfig> = {
  id: "magnetic-button",
  name: "Magnetic Button",
  description:
    "A button that leans toward your pointer or finger and springs back.",
  category: "buttons",
  tags: ["button", "magnetic", "hover", "interactive", "creative"],
  version: "1.0.0",

  dependencies: [],
  styling: "tailwind",
  clientComponent: true,

  component: MagneticButton,
  defaults: magneticButtonDefaults,

  schema: z
    .object({
      label: z.string().max(40),
      backgroundColor: hexColor,
      textColor: hexColor,
      strength: z.number().int().min(5).max(80),
      textParallax: z.boolean(),
      borderRadius: z.number().int().min(0).max(40),
      paddingX: z.number().int().min(12).max(64),
      paddingY: z.number().int().min(6).max(32),
      fontSize: z.number().int().min(12).max(24),
    })
    .strict(),

  controls: [
    { key: "label", label: "Button Text", type: "text", group: "Content" },
    {
      key: "strength",
      label: "Pull Strength",
      type: "slider",
      group: "Behavior",
      min: 5,
      max: 80,
      step: 1,
      unit: "%",
    },
    {
      key: "textParallax",
      label: "Text Parallax",
      type: "boolean",
      group: "Behavior",
      description:
        "The label moves a little less than the button, adding depth.",
    },
    {
      key: "backgroundColor",
      label: "Background",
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
      key: "borderRadius",
      label: "Border Radius",
      type: "slider",
      group: "Shape",
      min: 0,
      max: 40,
      step: 1,
      unit: "px",
    },
    {
      key: "paddingX",
      label: "Horizontal Padding",
      type: "slider",
      group: "Layout & Spacing",
      min: 12,
      max: 64,
      step: 1,
      unit: "px",
    },
    {
      key: "paddingY",
      label: "Vertical Padding",
      type: "slider",
      group: "Layout & Spacing",
      min: 6,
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
    {
      label: "Text on button",
      foreground: "textColor",
      background: "backgroundColor",
    },
  ],

  brand: { backgroundColor: "primary", textColor: "onPrimary" },

  presets: [
    {
      id: "ink",
      name: "Ink",
      values: { backgroundColor: "#0C0A09", textColor: "#FFFFFF" },
    },
    {
      id: "violet",
      name: "Violet",
      values: { backgroundColor: "#6D28D9", textColor: "#FFFFFF" },
    },
    {
      id: "lime",
      name: "Lime",
      values: { backgroundColor: "#BEF264", textColor: "#1A2E05" },
    },
    { id: "strong", name: "Strong pull", values: { strength: 70 } },
  ],
};
