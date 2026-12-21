import { z } from "zod";

import { hexColor, listOf, requiredText } from "../../shared/schema";
import type { ComponentDefinition } from "../../types";

import { BarChart, barChartDefaults, type BarChartConfig } from "./component";

export const barChart: ComponentDefinition<BarChartConfig> = {
  id: "bar-chart",
  name: "Bar Chart",
  description: "Grouped or stacked columns that grow in, with tooltips, keyboard access and a data table.",
  category: "charts",
  tags: ["chart", "bar", "column", "graph", "data", "dashboard", "stacked", "grouped", "animated"],
  version: "1.0.0",

  dependencies: [],
  styling: "tailwind",
  clientComponent: true,

  component: BarChart,
  defaults: barChartDefaults,

  schema: z
    .object({
      title: z.string().trim().min(1, "Charts need a title; it names the chart for screen readers.").max(60),
      data: listOf(z.object({ label: requiredText(24, "Label this row."), values: z.array(z.number().min(0, "Values can't be negative.")).min(1).max(3) }).strict(), 1, 24, "row"),
      seriesNames: listOf(requiredText(24, "Name this series."), 1, 3, "series name"),
      mode: z.enum(["grouped", "stacked"]),
      valueLabels: z.enum(["none", "highest"]),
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
      min: 1,
      max: 24,
      fields: [
        { key: "label", label: "Label", type: "text" },
        { key: "values", label: "Values", type: "numbers", namesFrom: "seriesNames" },
      ],
      newItem: { label: "New", values: [1000, 500] },
      description: "One value per series. Values can't be negative.",
    },
    { key: "seriesNames", label: "Series", type: "list", group: "Data", itemLabel: "Series", min: 1, max: 3, newItem: "New series", description: "Up to three. Each row gets a value per series." },
    {
      key: "mode",
      label: "Layout",
      type: "select",
      group: "Chart",
      options: [
        { label: "Grouped", value: "grouped" },
        { label: "Stacked", value: "stacked" },
      ],
    },
    {
      key: "valueLabels",
      label: "Value Labels",
      type: "select",
      group: "Chart",
      description: "Label one bar, not every bar: tooltips and the table carry the rest.",
      options: [
        { label: "Highest only", value: "highest" },
        { label: "None", value: "none" },
      ],
    },
    { key: "prefix", label: "Prefix", type: "text", group: "Numbers", description: "e.g. $" },
    { key: "suffix", label: "Suffix", type: "text", group: "Numbers", description: "e.g. % or h" },
    { key: "compact", label: "Compact (4.2K)", type: "boolean", group: "Numbers" },
    { key: "animate", label: "Grow In", type: "boolean", group: "Chart" },
    { key: "height", label: "Height", type: "slider", group: "Chart", min: 180, max: 480, step: 10, unit: "px" },
    { key: "series1Color", label: "Series 1", type: "color", group: "Colors" },
    { key: "series2Color", label: "Series 2", type: "color", group: "Colors" },
    { key: "series3Color", label: "Series 3", type: "color", group: "Colors" },
    { key: "textColor", label: "Text", type: "color", group: "Colors" },
    { key: "mutedColor", label: "Axis Text", type: "color", group: "Colors" },
    { key: "gridColor", label: "Gridlines", type: "color", group: "Colors" },
    { key: "surfaceColor", label: "Background", type: "color", group: "Colors", description: "Your page or card color (used for tooltips)." },
  ],

  contrastPairs: [
    { label: "Text", foreground: "textColor", background: "surfaceColor" },
    { label: "Axis text", foreground: "mutedColor", background: "surfaceColor" },
  ],

  brand: { textColor: "text", mutedColor: "muted", surfaceColor: "surface" },

  explainer: {
    summary: "An animated bar chart that you can explore by keyboard or read as a table.",
    steps: [
      {
        title: "Show data",
        body: "“Show data” opens a real table with the same numbers, for anyone who'd rather read than look.",
        diagram: "chart-table",
      },
      {
        title: "Explore by keyboard",
        body: "Arrow keys move between rows, Home and End jump to the ends, and each one is read aloud through a polite live region.",
        diagram: "arrow-keys",
      },
      {
        title: "Motion that respects people",
        body: "Bars grow in, unless reduced motion is on.",
        diagram: "reduced-motion",
      },
    ],
  },

  presets: [
    { group: "Examples", id: "grouped", name: "Grouped", values: { mode: "grouped", data: barChartDefaults.data, seriesNames: ["Revenue", "Costs"] } },
    { group: "Examples", id: "stacked", name: "Stacked", values: { mode: "stacked", title: "Signups by plan", seriesNames: ["Free", "Pro", "Team"], prefix: "", data: [
      { label: "Mon", values: [320, 120, 40] },
      { label: "Tue", values: [410, 160, 55] },
      { label: "Wed", values: [380, 150, 60] },
      { label: "Thu", values: [460, 190, 70] },
      { label: "Fri", values: [520, 210, 85] },
      { label: "Sat", values: [300, 90, 30] },
      { label: "Sun", values: [260, 80, 25] },
    ] } },
    { group: "Examples", id: "single", name: "Single series", values: { title: "Weekly active users", seriesNames: ["Users"], prefix: "", data: [
      { label: "W1", values: [1840] },
      { label: "W2", values: [2210] },
      { label: "W3", values: [2050] },
      { label: "W4", values: [2630] },
      { label: "W5", values: [2980] },
      { label: "W6", values: [3320] },
    ] } },
    { group: "Theme", id: "light", name: "Light", values: { surfaceColor: "#FFFFFF", textColor: "#191919", mutedColor: "#666666", gridColor: "#E8E8E8", series1Color: "#257DE0", series2Color: "#F47230", series3Color: "#00B894" } },
    { group: "Theme", id: "dark", name: "Dark", values: { surfaceColor: "#191919", textColor: "#EFEFEF", mutedColor: "#9C9C9C", gridColor: "#2E2E2E", series1Color: "#338CED", series2Color: "#E76624", series3Color: "#00A888" } },
  ],
};
