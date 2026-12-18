import { z } from "zod";

import type { ComponentDefinition } from "../../types";

import { BarChart, barChartDefaults, type BarChartConfig } from "./component";

const hexColor = z.string().regex(/^#[0-9a-fA-F]{6}$/);

const DATA_LINE = /^\s*[^,]{1,24},\s*\d+(\.\d+)?(\s*,\s*\d+(\.\d+)?){0,2}\s*$/;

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
      data: z
        .string()
        .max(2000)
        .refine((value) => {
          const lines = value.split("\n").filter((line) => line.trim());
          return lines.length >= 1 && lines.length <= 24 && lines.every((line) => DATA_LINE.test(line));
        }, 'Write 1 to 24 lines as "Label, value" (up to three values for three series), e.g. "Jan, 4200, 2600". Values can\'t be negative.'),
      seriesNames: z.string().max(80),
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
    { key: "data", label: "Data", type: "text", multiline: true, group: "Data", description: 'One row per line: "Label, value" — or "Label, a, b, c" for up to three series.' },
    { key: "seriesNames", label: "Series Names", type: "text", group: "Data", description: "Comma-separated, in the same order as the values." },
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

  presets: [
    { group: "Examples", id: "grouped", name: "Grouped", values: { mode: "grouped", data: barChartDefaults.data, seriesNames: "Revenue, Costs" } },
    { group: "Examples", id: "stacked", name: "Stacked", values: { mode: "stacked", title: "Signups by plan", seriesNames: "Free, Pro, Team", prefix: "", data: "Mon, 320, 120, 40\nTue, 410, 160, 55\nWed, 380, 150, 60\nThu, 460, 190, 70\nFri, 520, 210, 85\nSat, 300, 90, 30\nSun, 260, 80, 25" } },
    { group: "Examples", id: "single", name: "Single series", values: { title: "Weekly active users", seriesNames: "Users", prefix: "", data: "W1, 1840\nW2, 2210\nW3, 2050\nW4, 2630\nW5, 2980\nW6, 3320" } },
    { group: "Theme", id: "light", name: "Light", values: { surfaceColor: "#FFFFFF", textColor: "#191919", mutedColor: "#666666", gridColor: "#E8E8E8", series1Color: "#257DE0", series2Color: "#F47230", series3Color: "#00B894" } },
    { group: "Theme", id: "dark", name: "Dark", values: { surfaceColor: "#191919", textColor: "#EFEFEF", mutedColor: "#9C9C9C", gridColor: "#2E2E2E", series1Color: "#338CED", series2Color: "#E76624", series3Color: "#00A888" } },
  ],
};
