import { z } from "zod";

import type { ComponentDefinition } from "../../types";

import { Sparkline, sparklineDefaults, type SparklineConfig } from "./component";

const hexColor = z.string().regex(/^#[0-9a-fA-F]{6}$/);

export const sparkline: ComponentDefinition<SparklineConfig> = {
  id: "sparkline",
  name: "Sparkline",
  description: "A word-sized trend line with the latest value and change, for tables and cards.",
  category: "charts",
  tags: ["sparkline", "chart", "trend", "mini chart", "inline", "kpi", "data", "dashboard"],
  version: "1.0.0",

  dependencies: [],
  styling: "tailwind",
  clientComponent: true,

  component: Sparkline,
  defaults: sparklineDefaults,

  schema: z
    .object({
      label: z.string().trim().min(1, "Sparklines need a label; screen readers hear it with the trend.").max(60),
      data: z
        .string()
        .max(800)
        .refine((value) => {
          const parts = value.split(",").map((part) => part.trim()).filter(Boolean);
          return parts.length >= 2 && parts.length <= 60 && parts.every((part) => /^-?\d+(\.\d+)?$/.test(part));
        }, "Write 2 to 60 numbers, separated by commas."),
      width: z.number().int().min(60).max(320),
      height: z.number().int().min(20).max(80),
      area: z.boolean(),
      showValue: z.boolean(),
      showChange: z.boolean(),
      upIsGood: z.boolean(),
      prefix: z.string().max(3),
      suffix: z.string().max(4),
      compact: z.boolean(),
      lineColor: hexColor,
      textColor: hexColor,
      mutedColor: hexColor,
      goodColor: hexColor,
      badColor: hexColor,
      surfaceColor: hexColor,
    })
    .strict(),

  controls: [
    { key: "label", label: "Label", type: "text", group: "Data", description: "What it shows; screen readers hear it with the trend." },
    { key: "data", label: "Values", type: "text", multiline: true, group: "Data", description: "Numbers separated by commas, oldest first." },
    { key: "showValue", label: "Latest Value", type: "boolean", group: "Display" },
    { key: "showChange", label: "Change", type: "boolean", group: "Display" },
    { key: "upIsGood", label: "Up Is Good", type: "boolean", group: "Display", description: "Turn off for things like costs or response time." },
    { key: "area", label: "Area Wash", type: "boolean", group: "Display" },
    { key: "prefix", label: "Prefix", type: "text", group: "Numbers" },
    { key: "suffix", label: "Suffix", type: "text", group: "Numbers" },
    { key: "compact", label: "Compact (4.2K)", type: "boolean", group: "Numbers" },
    { key: "lineColor", label: "Line", type: "color", group: "Colors" },
    { key: "textColor", label: "Text", type: "color", group: "Colors" },
    { key: "mutedColor", label: "Secondary Text", type: "color", group: "Colors" },
    { key: "goodColor", label: "Good Change", type: "color", group: "Colors" },
    { key: "badColor", label: "Bad Change", type: "color", group: "Colors" },
    { key: "surfaceColor", label: "Background", type: "color", group: "Colors", description: "Your page or card color." },
    { key: "width", label: "Width", type: "slider", group: "Layout & Spacing", min: 60, max: 320, step: 5, unit: "px" },
    { key: "height", label: "Height", type: "slider", group: "Layout & Spacing", min: 20, max: 80, step: 2, unit: "px" },
  ],

  contrastPairs: [
    { label: "Value", foreground: "textColor", background: "surfaceColor" },
    { label: "Good change", foreground: "goodColor", background: "surfaceColor" },
    { label: "Bad change", foreground: "badColor", background: "surfaceColor" },
    { label: "Line", foreground: "lineColor", background: "surfaceColor", kind: "graphic" },
  ],

  brand: { textColor: "text", mutedColor: "muted", surfaceColor: "surface" },

  presets: [
    { group: "Examples", id: "revenue", name: "Revenue up", values: { label: "Revenue, last 12 weeks", data: sparklineDefaults.data, upIsGood: true, prefix: "$", suffix: "K" } },
    { group: "Examples", id: "latency", name: "Latency down", values: { label: "p95 latency, last 12 hours", data: "240, 236, 251, 228, 219, 224, 210, 198, 205, 190, 184, 176", upIsGood: false, prefix: "", suffix: "ms" } },
    { group: "Examples", id: "churn", name: "Churn up", values: { label: "Churn, last 8 months", data: "2.1, 2.3, 2.2, 2.6, 2.8, 2.7, 3.1, 3.4", upIsGood: false, prefix: "", suffix: "%", area: false } },
    { group: "Theme", id: "light", name: "Light", values: { surfaceColor: "#FFFFFF", textColor: "#191919", mutedColor: "#666666", lineColor: "#257DE0", goodColor: "#047857", badColor: "#B91C1C" } },
    { group: "Theme", id: "dark", name: "Dark", values: { surfaceColor: "#191919", textColor: "#EFEFEF", mutedColor: "#9C9C9C", lineColor: "#338CED", goodColor: "#34D399", badColor: "#F87171" } },
  ],
};
