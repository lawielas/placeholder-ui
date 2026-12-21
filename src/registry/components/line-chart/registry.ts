import { z } from "zod";

import { hexColor, listOf, requiredText } from "../../shared/schema";
import type { ComponentDefinition } from "../../types";

import { LineChart, lineChartDefaults, type LineChartConfig } from "./component";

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
      data: listOf(z.object({ label: requiredText(24, "Label this row."), values: z.array(z.number().min(0, "Values can't be negative.")).min(1).max(3) }).strict(), 2, 60, "row"),
      seriesNames: listOf(requiredText(24, "Name this series."), 1, 3, "series name"),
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
    {
      key: "data",
      label: "Data",
      type: "list",
      group: "Data",
      itemLabel: "Row",
      min: 2,
      max: 60,
      fields: [
        { key: "label", label: "Label", type: "text" },
        { key: "values", label: "Values", type: "numbers", namesFrom: "seriesNames" },
      ],
      newItem: { label: "New", values: [1000, 500] },
      description: "One value per series. Values can't be negative.",
    },
    { key: "seriesNames", label: "Series", type: "list", group: "Data", itemLabel: "Series", min: 1, max: 3, newItem: "New series", description: "Up to three. Each row gets a value per series." },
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

  explainer: {
    summary: "A line or area chart that you can explore by keyboard or read as a table.",
    steps: [
      {
        title: "Show data",
        body: "“Show data” opens a real table with every point, for anyone who'd rather read than look.",
        diagram: "chart-table",
      },
      {
        title: "Explore by keyboard",
        body: "Arrow keys move a crosshair between points, and each value is read aloud through a polite live region.",
        diagram: "arrow-keys",
      },
      {
        title: "Motion that respects people",
        body: "The line draws in, unless reduced motion is on.",
        diagram: "reduced-motion",
      },
    ],
  },

  presets: [
    { group: "Examples", id: "area", name: "Area", values: { variant: "area", curve: "smooth" } },
    { group: "Examples", id: "single", name: "Single line", values: { variant: "line", title: "Response time", seriesNames: ["p95"], suffix: "ms", compact: false, data: [
      { label: "Mon", values: [182] },
      { label: "Tue", values: [176] },
      { label: "Wed", values: [201] },
      { label: "Thu", values: [168] },
      { label: "Fri", values: [159] },
      { label: "Sat", values: [143] },
      { label: "Sun", values: [151] },
    ], showDots: true } },
    { group: "Examples", id: "three", name: "Three series", values: { title: "Plan revenue", seriesNames: ["Team", "Pro", "Free"], prefix: "$", data: [
      { label: "Q1", values: [12000, 8000, 900] },
      { label: "Q2", values: [15500, 9400, 1200] },
      { label: "Q3", values: [19000, 10100, 1500] },
      { label: "Q4", values: [24000, 11800, 1700] },
    ], variant: "line" } },
    { group: "Theme", id: "light", name: "Light", values: { surfaceColor: "#FFFFFF", textColor: "#191919", mutedColor: "#666666", gridColor: "#E8E8E8", series1Color: "#257DE0", series2Color: "#F47230", series3Color: "#00B894" } },
    { group: "Theme", id: "dark", name: "Dark", values: { surfaceColor: "#191919", textColor: "#EFEFEF", mutedColor: "#9C9C9C", gridColor: "#2E2E2E", series1Color: "#338CED", series2Color: "#E76624", series3Color: "#00A888" } },
  ],
};
