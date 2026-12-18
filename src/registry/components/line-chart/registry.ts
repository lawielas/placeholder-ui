import { z } from "zod";

import type { ComponentDefinition } from "../../types";

import { LineChart, lineChartDefaults, type LineChartConfig } from "./component";

const hexColor = z.string().regex(/^#[0-9a-fA-F]{6}$/);

const DATA_LINE = /^\s*[^,]{1,24},\s*\d+(\.\d+)?(\s*,\s*\d+(\.\d+)?){0,2}\s*$/;

export const lineChart: ComponentDefinition<LineChartConfig> = {
  id: "line-chart",
  name: "Line Chart",
  description: "Lines or areas that draw themselves in, with a snapping crosshair and tooltip.",
  category: "charts",
  tags: ["chart", "line", "area", "trend", "time series", "graph", "data", "dashboard", "animated"],
  version: "1.0.0",

  dependencies: [],
  styling: "tailwind",
  clientComponent: true,

  component: LineChart,
  defaults: lineChartDefaults,

  schema: z
    .object({
      title: z.string().trim().min(1, "Charts need a title; it names the chart for screen readers.").max(60),
      data: z
        .string()
        .max(3000)
        .refine((value) => {
          const lines = value.split("\n").filter((line) => line.trim());
          return lines.length >= 2 && lines.length <= 60 && lines.every((line) => DATA_LINE.test(line));
        }, 'Write 2 to 60 lines as "Label, value" (up to three values for three series), e.g. "W1, 1200, 980". Values can\'t be negative.'),
      seriesNames: z.string().max(80),
      variant: z.enum(["line", "area"]),
      curve: z.enum(["smooth", "straight"]),
      showDots: z.boolean(),
      prefix: z.string().max(3),
      suffix: z.string().max(4),
      compact: z.boolean(),
      animate: z.boolean(),
      height: z.number().int().min(180).max(480),
      series1Color: hexColor,
      series2Color: hexColor,
      series3Color: hexColor,
      textColor: hexColor,
      mutedColor: hexColor,
      gridColor: hexColor,
      surfaceColor: hexColor,
    })
    .strict(),

  controls: [
    { key: "title", label: "Title", type: "text", group: "Data" },
    { key: "data", label: "Data", type: "text", multiline: true, group: "Data", description: 'One point per line: "Label, value" — or "Label, a, b, c" for up to three series.' },
    { key: "seriesNames", label: "Series Names", type: "text", group: "Data", description: "Comma-separated, in the same order as the values." },
    {
      key: "variant",
      label: "Style",
      type: "select",
      group: "Chart",
      options: [
        { label: "Area", value: "area" },
        { label: "Line", value: "line" },
      ],
    },
    {
      key: "curve",
      label: "Curve",
      type: "select",
      group: "Chart",
      options: [
        { label: "Smooth", value: "smooth" },
        { label: "Straight", value: "straight" },
      ],
    },
    { key: "showDots", label: "Dots on Every Point", type: "boolean", group: "Chart" },
    { key: "animate", label: "Draw In", type: "boolean", group: "Chart" },
    { key: "height", label: "Height", type: "slider", group: "Chart", min: 180, max: 480, step: 10, unit: "px" },
    { key: "prefix", label: "Prefix", type: "text", group: "Numbers", description: "e.g. $" },
    { key: "suffix", label: "Suffix", type: "text", group: "Numbers", description: "e.g. % or ms" },
    { key: "compact", label: "Compact (4.2K)", type: "boolean", group: "Numbers" },
    { key: "series1Color", label: "Series 1", type: "color", group: "Colors" },
    { key: "series2Color", label: "Series 2", type: "color", group: "Colors" },
    { key: "series3Color", label: "Series 3", type: "color", group: "Colors" },
    { key: "textColor", label: "Text", type: "color", group: "Colors" },
    { key: "mutedColor", label: "Axis Text", type: "color", group: "Colors" },
    { key: "gridColor", label: "Gridlines", type: "color", group: "Colors" },
    { key: "surfaceColor", label: "Background", type: "color", group: "Colors", description: "Your page or card color (rings and tooltips)." },
  ],

  contrastPairs: [
    { label: "Text", foreground: "textColor", background: "surfaceColor" },
    { label: "Axis text", foreground: "mutedColor", background: "surfaceColor" },
  ],

  brand: { textColor: "text", mutedColor: "muted", surfaceColor: "surface" },

  presets: [
    { group: "Examples", id: "area", name: "Area", values: { variant: "area", curve: "smooth" } },
    { group: "Examples", id: "single", name: "Single line", values: { variant: "line", title: "Response time", seriesNames: "p95", suffix: "ms", compact: false, data: "Mon, 182\nTue, 176\nWed, 201\nThu, 168\nFri, 159\nSat, 143\nSun, 151", showDots: true } },
    { group: "Examples", id: "three", name: "Three series", values: { title: "Plan revenue", seriesNames: "Team, Pro, Free", prefix: "$", data: "Q1, 12000, 8000, 900\nQ2, 15500, 9400, 1200\nQ3, 19000, 10100, 1500\nQ4, 24000, 11800, 1700", variant: "line" } },
    { group: "Theme", id: "light", name: "Light", values: { surfaceColor: "#FFFFFF", textColor: "#191919", mutedColor: "#666666", gridColor: "#E8E8E8", series1Color: "#257DE0", series2Color: "#F47230", series3Color: "#00B894" } },
    { group: "Theme", id: "dark", name: "Dark", values: { surfaceColor: "#191919", textColor: "#EFEFEF", mutedColor: "#9C9C9C", gridColor: "#2E2E2E", series1Color: "#338CED", series2Color: "#E76624", series3Color: "#00A888" } },
  ],
};
