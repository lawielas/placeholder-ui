import { z } from "zod";

import { hexColor, listOf, requiredText } from "../../shared/schema";
import type { ComponentDefinition } from "../../types";

import { DonutChart, donutChartDefaults, type DonutChartConfig } from "./component";

export const donutChart: ComponentDefinition<DonutChartConfig> = {
  id: "donut-chart",
  name: "Donut Chart",
  description: "Slices that sweep in around a ring, with the total in the middle and a legend of values.",
  category: "charts",
  tags: ["chart", "donut", "pie", "share", "breakdown", "proportion", "data", "dashboard", "animated"],
  version: "1.0.0",

  dependencies: [],
  styling: "tailwind",
  clientComponent: true,

  component: DonutChart,
  defaults: donutChartDefaults,

  schema: z
    .object({
      title: z.string().trim().min(1, "Charts need a title; it names the chart for screen readers.").max(60),
      data: listOf(z.object({ label: requiredText(24, "Label this slice."), value: z.number().positive("Values need to be above zero.") }).strict(), 1, 8, "slice"),
      colors: z
        .string()
        .max(200)
        .refine((value) => {
          const list = value.split(",").map((color) => color.trim());
          return list.length >= 1 && list.length <= 8 && list.every((color) => /^#[0-9a-fA-F]{6}$/.test(color));
        }, "Write 1 to 8 colors like #257DE0, separated by commas, in slice order."),
      centerLabel: z.string().max(20),
      thickness: z.number().int().min(10).max(60),
      size: z.number().int().min(140).max(360),
      prefix: z.string().max(3),
      suffix: z.string().max(4),
      compact: z.boolean(),
      animate: z.boolean(),
      textColor: hexColor,
      mutedColor: hexColor,
      surfaceColor: hexColor,
    })
    .strict(),

  controls: [
    { key: "title", label: "Title", type: "text", group: "Data" },
    {
      key: "data",
      label: "Slices",
      type: "list",
      group: "Data",
      itemLabel: "Slice",
      min: 1,
      max: 8,
      fields: [
        { key: "label", label: "Label", type: "text" },
        { key: "value", label: "Value", type: "number", min: 0 },
      ],
      newItem: { label: "Other", value: 300 },
      description: "Up to 8. Fold small ones into “Other”.",
    },
    { key: "centerLabel", label: "Center Label", type: "text", group: "Data", description: "Shown under the total, e.g. Visits." },
    { key: "colors", label: "Slice Colors", type: "text", group: "Colors", description: "In slice order. The default order stays distinguishable with color blindness; keep it if you can." },
    { key: "prefix", label: "Prefix", type: "text", group: "Numbers", description: "e.g. $" },
    { key: "suffix", label: "Suffix", type: "text", group: "Numbers" },
    { key: "compact", label: "Compact (4.2K)", type: "boolean", group: "Numbers" },
    { key: "animate", label: "Sweep In", type: "boolean", group: "Chart" },
    { key: "size", label: "Size", type: "slider", group: "Chart", min: 140, max: 360, step: 10, unit: "px" },
    { key: "thickness", label: "Ring Thickness", type: "slider", group: "Chart", min: 10, max: 60, step: 1, unit: "px" },
    { key: "textColor", label: "Text", type: "color", group: "Colors" },
    { key: "mutedColor", label: "Secondary Text", type: "color", group: "Colors" },
    { key: "surfaceColor", label: "Background", type: "color", group: "Colors", description: "Your page or card color." },
  ],

  contrastPairs: [
    { label: "Text", foreground: "textColor", background: "surfaceColor" },
    { label: "Secondary text", foreground: "mutedColor", background: "surfaceColor" },
  ],

  brand: { textColor: "text", mutedColor: "muted", surfaceColor: "surface" },

  explainer: {
    summary: "A donut chart with keyboard exploration and spoken values.",
    steps: [
      {
        title: "Explore by keyboard",
        body: "Arrow keys move between slices, and each slice's label, value and share are read aloud through a polite live region.",
        diagram: "arrow-keys",
      },
      {
        title: "Never color alone",
        body: "Every slice is named in the legend with its value, so people who can't tell the colors apart still know which is which.",
        diagram: "chart-table",
      },
      {
        title: "Motion that respects people",
        body: "Slices sweep in, unless reduced motion is on.",
        diagram: "reduced-motion",
      },
    ],
  },

  presets: [
    { group: "Examples", id: "traffic", name: "Traffic", values: { title: "Traffic sources", data: donutChartDefaults.data, centerLabel: "Visits", prefix: "" } },
    { group: "Examples", id: "budget", name: "Budget", values: { title: "Budget", data: [
      { label: "Salaries", value: 62000 },
      { label: "Tools", value: 9000 },
      { label: "Marketing", value: 14000 },
      { label: "Office", value: 7000 },
    ], centerLabel: "Total", prefix: "$", thickness: 18 } },
    { group: "Examples", id: "thick", name: "Thick ring", values: { thickness: 44, size: 240 } },
    { group: "Theme", id: "light", name: "Light", values: { surfaceColor: "#FFFFFF", textColor: "#191919", mutedColor: "#666666", colors: "#257DE0, #F47230, #00B894, #F2A600, #EE7FAC, #008A17, #6A4CE2, #EC4647" } },
    { group: "Theme", id: "dark", name: "Dark", values: { surfaceColor: "#191919", textColor: "#EFEFEF", mutedColor: "#9C9C9C", colors: "#338CED, #E76624, #00A888, #D28E05, #E24D8B, #0AAC23, #9887EF, #EB6263" } },
  ],
};
