import { z } from "zod";

import type { ComponentDefinition } from "../../types";

import { ProgressRing, progressRingDefaults, type ProgressRingConfig } from "./component";

const hexColor = z.string().regex(/^#[0-9a-fA-F]{6}$/);

export const progressRing: ComponentDefinition<ProgressRingConfig> = {
  id: "progress-ring",
  name: "Progress Ring",
  description: "A circular gauge that draws itself in, with an optional gradient. Pure CSS.",
  category: "feedback",
  tags: ["progress", "ring", "circle", "gauge", "chart", "meter", "animated", "creative"],
  version: "1.0.0",

  dependencies: [],
  styling: "tailwind",
  clientComponent: false,

  component: ProgressRing,
  defaults: progressRingDefaults,

  schema: z
    .object({
      value: z.number().int().min(0).max(100),
      label: z.string().min(1).max(30),
      size: z.number().int().min(64).max(240),
      thickness: z.number().int().min(4).max(28),
      color: hexColor,
      gradient: z.boolean(),
      colorEnd: hexColor,
      trackColor: hexColor,
      valueColor: hexColor,
      labelColor: hexColor,
      roundCaps: z.boolean(),
      showValue: z.boolean(),
      duration: z.number().int().min(200).max(2500),
    })
    .strict(),

  controls: [
    { key: "value", label: "Progress", type: "slider", group: "Content", min: 0, max: 100, step: 1, unit: "%" },
    { key: "label", label: "Label", type: "text", group: "Content", description: "Also the accessible name." },
    { key: "showValue", label: "Show Value", type: "boolean", group: "Content" },
    { key: "color", label: "Ring Color", type: "color", group: "Appearance" },
    { key: "gradient", label: "Gradient", type: "boolean", group: "Appearance" },
    { key: "colorEnd", label: "Gradient End", type: "color", group: "Appearance", visibleWhen: { key: "gradient", equals: true } },
    { key: "trackColor", label: "Track Color", type: "color", group: "Appearance" },
    { key: "valueColor", label: "Value Color", type: "color", group: "Appearance" },
    { key: "labelColor", label: "Label Color", type: "color", group: "Appearance" },
    { key: "size", label: "Size", type: "slider", group: "Shape", min: 64, max: 240, step: 2, unit: "px" },
    { key: "thickness", label: "Thickness", type: "slider", group: "Shape", min: 4, max: 28, step: 1, unit: "px" },
    { key: "roundCaps", label: "Round Ends", type: "boolean", group: "Shape" },
    { key: "duration", label: "Draw Duration", type: "slider", group: "Animation", min: 200, max: 2500, step: 50, unit: "ms" },
  ],

  contrastPairs: [{ label: "Ring on track", foreground: "color", background: "trackColor", kind: "graphic" }],

  brand: { valueColor: "text", labelColor: "muted" },

  presets: [
    { id: "violet", name: "Violet", values: { color: "#7C3AED", colorEnd: "#DB2777", gradient: true } },
    { id: "health", name: "Health", values: { color: "#15803D", colorEnd: "#65A30D", trackColor: "#DCFCE7", label: "Daily goal", value: 86 } },
    { id: "thin", name: "Thin", values: { thickness: 5, roundCaps: false, gradient: false, color: "#0C0A09" } },
    { id: "danger", name: "Almost full", values: { value: 94, color: "#B91C1C", colorEnd: "#EA580C", label: "Disk space" } },
  ],
};
