import { z } from "zod";

import type { ComponentDefinition } from "../../types";

import { ProgressBar, progressBarDefaults, type ProgressBarConfig } from "./component";

const hexColor = z.string().regex(/^#[0-9a-fA-F]{6}$/);

export const progressBar: ComponentDefinition<ProgressBarConfig> = {
  id: "progress-bar",
  name: "Progress Bar",
  description: "An accessible progress indicator with an optional gradient fill.",
  category: "feedback",
  tags: ["progress", "loading", "upload", "meter", "bar"],
  version: "1.0.0",

  dependencies: [],
  styling: "tailwind",
  clientComponent: true,

  component: ProgressBar,
  defaults: progressBarDefaults,

  schema: z
    .object({
      label: z.string().min(1).max(40),
      value: z.number().int().min(0).max(100),
      showLabel: z.boolean(),
      showValue: z.boolean(),
      fillColor: hexColor,
      gradient: z.boolean(),
      fillColorEnd: hexColor,
      trackColor: hexColor,
      labelColor: hexColor,
      height: z.number().int().min(2).max(24),
      shape: z.enum(["pill", "square"]),
      width: z.number().int().min(160).max(560),
    })
    .strict(),

  controls: [
    { key: "label", label: "Label", type: "text", group: "Content", description: "Also the accessible name when hidden." },
    { key: "value", label: "Progress", type: "slider", group: "Content", min: 0, max: 100, step: 1, unit: "%" },
    { key: "showLabel", label: "Show Label", type: "boolean", group: "Content" },
    { key: "showValue", label: "Show Percentage", type: "boolean", group: "Content" },
    { key: "fillColor", label: "Fill Color", type: "color", group: "Appearance" },
    { key: "gradient", label: "Gradient Fill", type: "boolean", group: "Appearance" },
    { key: "fillColorEnd", label: "Gradient End", type: "color", group: "Appearance", visibleWhen: { key: "gradient", equals: true } },
    { key: "trackColor", label: "Track Color", type: "color", group: "Appearance" },
    { key: "labelColor", label: "Label Color", type: "color", group: "Appearance" },
    { key: "height", label: "Height", type: "slider", group: "Shape", min: 2, max: 24, step: 1, unit: "px" },
    {
      key: "shape",
      label: "Ends",
      type: "select",
      group: "Shape",
      options: [
        { label: "Rounded", value: "pill" },
        { label: "Square", value: "square" },
      ],
    },
    { key: "width", label: "Max Width", type: "slider", group: "Layout & Spacing", min: 160, max: 560, step: 10, unit: "px" },
  ],

  contrastPairs: [
    { label: "Fill against track", foreground: "fillColor", background: "trackColor", kind: "graphic" },
  ],

  brand: { fillColor: "primary", labelColor: "text" },

  presets: [
    { id: "violet", name: "Violet", values: { fillColor: "#6D28D9", fillColorEnd: "#C026D3", gradient: true, trackColor: "#E7E5E4" } },
    { id: "emerald", name: "Emerald", values: { fillColor: "#059669", fillColorEnd: "#84CC16", gradient: true, trackColor: "#D1FAE5" } },
    { id: "mono", name: "Mono", values: { fillColor: "#0C0A09", gradient: false, trackColor: "#E7E5E4", shape: "square", height: 4 } },
    { id: "thick", name: "Thick", values: { height: 20, shape: "pill" } },
  ],
};
