import { z } from "zod";

import { hexColor, listOf, requiredText } from "../../shared/schema";
import type { ComponentDefinition } from "../../types";

import { GaugeChart, gaugeChartDefaults, type GaugeChartConfig } from "./component";

export const gaugeChart: ComponentDefinition<GaugeChartConfig> = {
  id: "gauge-chart",
  name: "Gauge",
  description: "One number on a half circle, with zones that say in words what it means.",
  category: "charts",
  tags: ["chart", "gauge", "meter", "dial", "score", "kpi", "graph", "data", "dashboard"],
  schema: z
    .object({
      zones: listOf(
        z.object({ label: requiredText(24, "Say what this zone means."), upTo: z.number(), color: hexColor }).strict(),
        0,
        5,
        "zone",
      ),
      label: requiredText(40),
      value: z.number().int().min(-1000000).max(1000000),
      min: z.number().int().min(-1000000).max(1000000),
      max: z.number().int().min(-1000000).max(1000000),
      prefix: z.string().max(3),
      suffix: z.string().max(6),
      thickness: z.number().int().min(6).max(36),
      animate: z.boolean(),
      surfaceColor: hexColor,
      textColor: hexColor,
      mutedColor: hexColor,
      trackColor: hexColor,
      borderRadius: z.number().int().min(0).max(28),
    })
    .strict(),
  controls: [
    { key: "label", label: "Label", group: "Data", type: "text" },
    { key: "value", label: "Value", group: "Data", type: "number", min: -1000000, max: 1000000, step: 1 },
    { key: "min", label: "Lowest", group: "Data", type: "number", min: -1000000, max: 1000000, step: 1 },
    { key: "max", label: "Highest", group: "Data", type: "number", min: -1000000, max: 1000000, step: 1 },
    { key: "prefix", label: "Prefix", group: "Data", type: "text" },
    { key: "suffix", label: "Suffix", group: "Data", type: "text" },
    {
      key: "zones",
      label: "Zones",
      type: "list",
      group: "Zones",
      itemLabel: "Zone",
      min: 0,
      max: 5,
      fields: [
        { key: "label", label: "Meaning", type: "text" },
        { key: "upTo", label: "Up to", type: "number" },
        { key: "color", label: "Color", type: "color" },
      ],
      newItem: { label: "Over", upTo: 120, color: "#7F1D1D" },
    },
    { key: "thickness", label: "Thickness", group: "Chart", type: "slider", min: 6, max: 36, step: 1, unit: "px" },
    { key: "animate", label: "Sweep In", group: "Chart", type: "boolean" },
    { key: "surfaceColor", label: "Surface", group: "Colors", type: "color" },
    { key: "textColor", label: "Text", group: "Colors", type: "color" },
    { key: "mutedColor", label: "Muted Text", group: "Colors", type: "color" },
    { key: "trackColor", label: "Track", group: "Colors", type: "color" },
    { key: "borderRadius", label: "Corner Radius", group: "Chart", type: "slider", min: 0, max: 28, step: 1, unit: "px" },
  ],
  contrastPairs: [
    { label: "Text", foreground: "textColor", background: "surfaceColor" },
    { label: "Muted text", foreground: "mutedColor", background: "surfaceColor" },
  ],
  brand: { surfaceColor: "surface", textColor: "text", mutedColor: "muted", trackColor: "border", borderRadius: "radius" },
  presets: [
    {
      group: "Example",
      id: "storage",
      name: "Storage",
      values: { label: "Storage used", value: 68, min: 0, max: 100, suffix: "%", zones: gaugeChartDefaults.zones },
    },
    {
      group: "Example",
      id: "score",
      name: "Survey score",
      values: {
        label: "Net promoter score",
        value: 42,
        min: -100,
        max: 100,
        suffix: "",
        zones: [
          { label: "Needs work", upTo: 0, color: "#DC2626" },
          { label: "Good", upTo: 50, color: "#0D9488" },
          { label: "Excellent", upTo: 100, color: "#16A34A" },
        ],
      },
    },
    {
      group: "Theme",
      id: "light",
      name: "Light",
      values: { surfaceColor: "#FFFFFF", textColor: "#1C1917", mutedColor: "#57534E", trackColor: "#E7E5E4" },
    },
    {
      group: "Theme",
      id: "dark",
      name: "Dark",
      values: { surfaceColor: "#1C1917", textColor: "#F5F5F4", mutedColor: "#A8A29E", trackColor: "#44403C" },
    },
  ],

  version: "1.0.0",
  dependencies: [],
  styling: "tailwind",
  clientComponent: false,
  component: GaugeChart,
  defaults: gaugeChartDefaults,
};
