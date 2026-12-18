import { z } from "zod";

import type { ComponentDefinition } from "../../types";

import {
  AnimatedCounter,
  animatedCounterDefaults,
  type AnimatedCounterConfig,
} from "./component";

const hexColor = z.string().regex(/^#[0-9a-fA-F]{6}$/);

export const animatedCounter: ComponentDefinition<AnimatedCounterConfig> = {
  id: "animated-counter",
  name: "Animated Counter",
  description: "A number that counts up when it scrolls into view.",
  category: "text",
  tags: ["counter", "number", "stats", "count up", "animated", "creative"],
  version: "1.0.0",

  dependencies: [],
  styling: "tailwind",
  clientComponent: true,

  component: AnimatedCounter,
  defaults: animatedCounterDefaults,

  schema: z
    .object({
      value: z.number().min(0).max(1_000_000_000),
      prefix: z.string().max(4),
      suffix: z.string().max(6),
      decimals: z.number().int().min(0).max(2),
      separator: z.boolean(),
      label: z.string().max(40),
      duration: z.number().int().min(300).max(6000),
      easing: z.enum(["ease-out", "linear"]),
      startOnView: z.boolean(),
      valueColor: hexColor,
      labelColor: hexColor,
      fontSize: z.number().int().min(24).max(96),
    })
    .strict(),

  controls: [
    { key: "value", label: "Value", type: "number", group: "Content", min: 0, max: 1_000_000_000, step: 1 },
    { key: "prefix", label: "Prefix", type: "text", group: "Content" },
    { key: "suffix", label: "Suffix", type: "text", group: "Content" },
    { key: "label", label: "Label", type: "text", group: "Content" },
    { key: "decimals", label: "Decimals", type: "slider", group: "Format", min: 0, max: 2, step: 1 },
    { key: "separator", label: "Thousands Separator", type: "boolean", group: "Format" },
    { key: "duration", label: "Duration", type: "slider", group: "Animation", min: 300, max: 6000, step: 100, unit: "ms" },
    {
      key: "easing",
      label: "Easing",
      type: "select",
      group: "Animation",
      options: [
        { label: "Ease out", value: "ease-out" },
        { label: "Linear", value: "linear" },
      ],
    },
    { key: "startOnView", label: "Start When Visible", type: "boolean", group: "Animation" },
    { key: "valueColor", label: "Number Color", type: "color", group: "Appearance" },
    { key: "labelColor", label: "Label Color", type: "color", group: "Appearance" },
    { key: "fontSize", label: "Font Size", type: "slider", group: "Typography", min: 24, max: 96, step: 1, unit: "px" },
  ],

  brand: { valueColor: "text", labelColor: "muted" },

  presets: [
    { id: "revenue", name: "Revenue", values: { value: 48250, prefix: "$", suffix: "", decimals: 0, label: "Revenue this month" } },
    { id: "users", name: "Users", values: { value: 120000, prefix: "", suffix: "+", decimals: 0, label: "Developers", valueColor: "#6D28D9" } },
    { id: "uptime", name: "Uptime", values: { value: 99.99, prefix: "", suffix: "%", decimals: 2, label: "Uptime", valueColor: "#15803D" } },
  ],
};
