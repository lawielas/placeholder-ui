import { z } from "zod";

import type { ComponentDefinition } from "../../types";

import { RangeSlider, rangeSliderDefaults, type RangeSliderConfig } from "./component";

const hexColor = z.string().regex(/^#[0-9a-fA-F]{6}$/);

export const rangeSlider: ComponentDefinition<RangeSliderConfig> = {
  id: "range-slider",
  name: "Range Slider",
  description: "A two-thumb range for filters like price, with live values.",
  category: "forms",
  tags: ["range", "slider", "dual", "price", "filter", "min max", "input", "form"],
  version: "1.0.0",

  dependencies: [],
  styling: "tailwind",
  clientComponent: true,

  component: RangeSlider,
  defaults: rangeSliderDefaults,

  schema: z
    .object({
      label: z.string().trim().min(1, "The slider needs a label.").max(30),
      min: z.number().int().min(-100000).max(100000),
      max: z.number().int().min(-100000).max(100000),
      step: z.number().int().min(1).max(10000),
      startLow: z.number().int().min(-100000).max(100000),
      startHigh: z.number().int().min(-100000).max(100000),
      prefix: z.string().max(4),
      suffix: z.string().max(6),
      showValues: z.boolean(),
      width: z.number().int().min(200).max(640),
      textColor: hexColor,
      trackColor: hexColor,
      fillColor: hexColor,
      thumbColor: hexColor,
    })
    .strict(),

  controls: [
    { key: "label", label: "Label", type: "text", group: "Content", description: "Also names the thumbs, e.g. “Minimum price”." },
    { key: "prefix", label: "Prefix", type: "text", group: "Content" },
    { key: "suffix", label: "Suffix", type: "text", group: "Content" },
    { key: "showValues", label: "Show Values", type: "boolean", group: "Content" },
    { key: "min", label: "Min", type: "number", group: "Range", min: -100000, max: 100000, step: 1 },
    { key: "max", label: "Max", type: "number", group: "Range", min: -100000, max: 100000, step: 1 },
    { key: "step", label: "Step", type: "number", group: "Range", min: 1, max: 10000, step: 1 },
    { key: "startLow", label: "Start Low", type: "number", group: "Range", min: -100000, max: 100000, step: 1, description: "Values outside Min–Max are clamped." },
    { key: "startHigh", label: "Start High", type: "number", group: "Range", min: -100000, max: 100000, step: 1 },
    { key: "textColor", label: "Text Color", type: "color", group: "Appearance" },
    { key: "trackColor", label: "Track", type: "color", group: "Appearance" },
    { key: "fillColor", label: "Fill & Thumb Border", type: "color", group: "Appearance" },
    { key: "thumbColor", label: "Thumb", type: "color", group: "Appearance" },
    { key: "width", label: "Width", type: "slider", group: "Layout & Spacing", min: 200, max: 640, step: 10, unit: "px" },
  ],

  contrastPairs: [{ label: "Fill on track", foreground: "fillColor", background: "trackColor", kind: "graphic" }],

  brand: { textColor: "text", fillColor: "primary" },

  presets: [
    { id: "price", name: "Price", values: { label: "Price", min: 0, max: 1000, step: 10, startLow: 200, startHigh: 750, prefix: "$", suffix: "" } },
    { id: "age", name: "Age", values: { label: "Age", min: 18, max: 99, step: 1, startLow: 25, startHigh: 45, prefix: "", suffix: "", fillColor: "#0369A1" } },
    { id: "temperature", name: "Temperature", values: { label: "Temperature", min: -10, max: 40, step: 1, startLow: 18, startHigh: 24, prefix: "", suffix: "°C", fillColor: "#C2410C" } },
  ],
};
