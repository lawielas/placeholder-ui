import { z } from "zod";

import { hexColor, listOf, requiredText } from "../../shared/schema";
import type { ComponentDefinition } from "../../types";

import { RadarChart, radarChartDefaults, type RadarChartConfig } from "./component";

export const radarChart: ComponentDefinition<RadarChartConfig> = {
  id: "radar-chart",
  name: "Radar Chart",
  description:
    "Up to three profiles across the same measures, told apart by pattern as well as color, with keyboard access and a data table.",
  category: "charts",
  tags: ["chart", "radar", "spider", "compare", "skills", "profile", "graph", "data", "dashboard"],
  schema: z
    .object({
      data: listOf(
        z
          .object({
            label: requiredText(16, "Label this measure."),
            values: z.array(z.number().min(0, "Values can't be negative.")).min(1).max(3),
          })
          .strict(),
        3,
        10,
        "measure",
      ),
      seriesNames: listOf(requiredText(24, "Name this series."), 1, 3, "series name"),
      title: requiredText(60),
      max: z.number().int().min(1).max(1000),
      suffix: z.string().max(4),
      fill: z.number().int().min(0).max(50),
      series1Color: hexColor,
      series2Color: hexColor,
      series3Color: hexColor,
      surfaceColor: hexColor,
      textColor: hexColor,
      mutedColor: hexColor,
      gridColor: hexColor,
      borderRadius: z.number().int().min(0).max(28),
    })
    .strict(),
  controls: [
    { key: "title", label: "Title", group: "Data", type: "text" },
    {
      key: "data",
      label: "Measures",
      type: "list",
      group: "Data",
      itemLabel: "Measure",
      min: 3,
      max: 10,
      fields: [
        { key: "label", label: "Label", type: "text" },
        { key: "values", label: "Values", type: "numbers", namesFrom: "seriesNames" },
      ],
      newItem: { label: "Support", values: [6, 6] },
    },
    {
      key: "seriesNames",
      label: "Series",
      type: "list",
      group: "Data",
      itemLabel: "Series",
      min: 1,
      max: 3,
      newItem: "Growth",
      description: "Up to three. More than that and nobody can read it.",
    },
    {
      key: "max",
      label: "Highest Value",
      group: "Data",
      type: "number",
      min: 1,
      max: 1000,
      step: 1,
      description: "The outer ring. Larger values stop there.",
    },
    { key: "suffix", label: "Suffix", group: "Data", type: "text", description: "e.g. %" },
    { key: "fill", label: "Fill", group: "Chart", type: "slider", min: 0, max: 50, step: 1, unit: "%" },
    { key: "series1Color", label: "Series 1", group: "Colors", type: "color" },
    { key: "series2Color", label: "Series 2", group: "Colors", type: "color" },
    { key: "series3Color", label: "Series 3", group: "Colors", type: "color" },
    { key: "surfaceColor", label: "Surface", group: "Colors", type: "color" },
    { key: "textColor", label: "Text", group: "Colors", type: "color" },
    { key: "mutedColor", label: "Muted Text", group: "Colors", type: "color" },
    { key: "gridColor", label: "Grid", group: "Colors", type: "color" },
    { key: "borderRadius", label: "Corner Radius", group: "Chart", type: "slider", min: 0, max: 28, step: 1, unit: "px" },
  ],
  contrastPairs: [
    { label: "Text", foreground: "textColor", background: "surfaceColor" },
    { label: "Muted text", foreground: "mutedColor", background: "surfaceColor" },
    { label: "Series 1", foreground: "series1Color", background: "surfaceColor", kind: "graphic" },
    { label: "Series 2", foreground: "series2Color", background: "surfaceColor", kind: "graphic" },
    { label: "Series 3", foreground: "series3Color", background: "surfaceColor", kind: "graphic" },
  ],
  brand: { surfaceColor: "surface", textColor: "text", mutedColor: "muted", borderRadius: "radius" },
  explainer: {
    summary: "A comparison you can read by pointing, by keyboard or as a table.",
    steps: [
      {
        title: "Show data",
        body: "“Show data” opens a real table with the same numbers. Radar shapes are hard to judge by eye, so exact values are never far away.",
        diagram: "chart-table",
      },
      {
        title: "Explore by keyboard",
        body: "Focus the chart and use the arrow keys: each measure is shown under the drawing and read aloud.",
        diagram: "arrow-keys",
      },
    ],
  },
  presets: [
    {
      group: "Example",
      id: "skills",
      name: "Two teams",
      values: { title: "Team skills", data: radarChartDefaults.data, seriesNames: ["Studio", "Platform"], max: 10, suffix: "" },
    },
    {
      group: "Example",
      id: "single",
      name: "One profile",
      values: {
        title: "Product score",
        seriesNames: ["Score"],
        max: 100,
        suffix: "%",
        data: [
          { label: "Speed", values: [92] },
          { label: "Clarity", values: [78] },
          { label: "Access", values: [88] },
          { label: "Support", values: [64] },
          { label: "Value", values: [71] },
        ],
      },
    },
    {
      group: "Theme",
      id: "light",
      name: "Light",
      values: {
        series1Color: "#6D28D9",
        series2Color: "#C2410C",
        series3Color: "#0F766E",
        surfaceColor: "#FFFFFF",
        textColor: "#1C1917",
        mutedColor: "#57534E",
        gridColor: "#D6D3D1",
      },
    },
    {
      group: "Theme",
      id: "dark",
      name: "Dark",
      values: {
        series1Color: "#C4B5FD",
        series2Color: "#FDBA74",
        series3Color: "#5EEAD4",
        surfaceColor: "#1C1917",
        textColor: "#F5F5F4",
        mutedColor: "#A8A29E",
        gridColor: "#57534E",
      },
    },
  ],

  version: "1.0.0",
  dependencies: [],
  styling: "tailwind",
  clientComponent: true,
  component: RadarChart,
  defaults: radarChartDefaults,
};
