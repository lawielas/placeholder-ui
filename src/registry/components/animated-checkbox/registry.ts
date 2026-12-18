import { z } from "zod";

import type { ComponentDefinition } from "../../types";

import {
  AnimatedCheckbox,
  animatedCheckboxDefaults,
  type AnimatedCheckboxConfig,
} from "./component";

const hexColor = z.string().regex(/^#[0-9a-fA-F]{6}$/);

export const animatedCheckbox: ComponentDefinition<AnimatedCheckboxConfig> = {
  id: "animated-checkbox",
  name: "Animated Checkbox",
  description: "A native checkbox whose checkmark draws itself. Pure CSS.",
  category: "forms",
  tags: ["checkbox", "check", "form", "toggle", "consent", "animated", "creative"],
  version: "1.0.0",

  dependencies: [],
  styling: "tailwind",
  clientComponent: false,

  component: AnimatedCheckbox,
  defaults: animatedCheckboxDefaults,

  schema: z
    .object({
      label: z.string().min(1).max(60),
      description: z.string().max(100),
      defaultChecked: z.boolean(),
      shape: z.enum(["square", "rounded", "circle"]),
      size: z.number().int().min(16).max(36),
      checkedColor: hexColor,
      checkColor: hexColor,
      borderColor: hexColor,
      labelColor: hexColor,
      duration: z.number().int().min(100).max(1000),
    })
    .strict(),

  controls: [
    { key: "label", label: "Label", type: "text", group: "Content" },
    { key: "description", label: "Description", type: "text", group: "Content", description: "Leave empty to hide." },
    { key: "defaultChecked", label: "Checked by Default", type: "boolean", group: "Behavior" },
    {
      key: "shape",
      label: "Shape",
      type: "select",
      group: "Shape",
      options: [
        { label: "Rounded", value: "rounded" },
        { label: "Square", value: "square" },
        { label: "Circle", value: "circle" },
      ],
    },
    { key: "size", label: "Size", type: "slider", group: "Shape", min: 16, max: 36, step: 1, unit: "px" },
    { key: "checkedColor", label: "Checked Color", type: "color", group: "Appearance" },
    { key: "checkColor", label: "Checkmark Color", type: "color", group: "Appearance" },
    { key: "borderColor", label: "Border", type: "color", group: "Appearance" },
    { key: "labelColor", label: "Label Color", type: "color", group: "Appearance" },
    { key: "duration", label: "Draw Duration", type: "slider", group: "Animation", min: 100, max: 1000, step: 50, unit: "ms" },
  ],

  contrastPairs: [
    { label: "Checkmark on box", foreground: "checkColor", background: "checkedColor", kind: "graphic" },
  ],

  brand: { checkedColor: "primary", checkColor: "onPrimary", labelColor: "text" },

  presets: [
    { id: "violet", name: "Violet", values: { checkedColor: "#7C3AED", checkColor: "#FFFFFF" } },
    { id: "green", name: "Done", values: { checkedColor: "#15803D", shape: "circle" } },
    { id: "ink", name: "Ink", values: { checkedColor: "#0C0A09", shape: "square", duration: 200 } },
  ],
};
