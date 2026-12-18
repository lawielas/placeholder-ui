import { z } from "zod";

import type { ComponentDefinition } from "../../types";

import { StatCard, statCardDefaults, type StatCardConfig } from "./component";

const hexColor = z.string().regex(/^#[0-9a-fA-F]{6}$/);

export const statCard: ComponentDefinition<StatCardConfig> = {
  id: "stat-card",
  name: "Stat Card",
  description: "A metric card with a trend indicator and an optional sparkline.",
  category: "cards",
  tags: ["card", "stats", "dashboard", "metric", "kpi"],
  version: "1.0.0",

  dependencies: [],
  styling: "tailwind",
  clientComponent: false,

  component: StatCard,
  defaults: statCardDefaults,

  schema: z
    .object({
      label: z.string().max(40),
      value: z.string().min(1).max(20),
      change: z.string().max(12),
      changeLabel: z.string().max(30),
      trend: z.enum(["up", "down", "neutral"]),
      showSparkline: z.boolean(),
      backgroundColor: hexColor,
      borderColor: hexColor,
      labelColor: hexColor,
      valueColor: hexColor,
      positiveColor: hexColor,
      negativeColor: hexColor,
      valueSize: z.number().int().min(20).max(48),
      borderRadius: z.number().int().min(0).max(32),
      padding: z.number().int().min(12).max(48),
    })
    .strict(),

  controls: [
    { key: "label", label: "Label", type: "text", group: "Content" },
    { key: "value", label: "Value", type: "text", group: "Content" },
    { key: "change", label: "Change", type: "text", group: "Content", description: "Leave empty to hide the change row." },
    { key: "changeLabel", label: "Change Caption", type: "text", group: "Content" },
    {
      key: "trend",
      label: "Trend",
      type: "select",
      group: "Content",
      options: [
        { label: "Up", value: "up" },
        { label: "Down", value: "down" },
        { label: "Neutral", value: "neutral" },
      ],
    },
    { key: "showSparkline", label: "Show Sparkline", type: "boolean", group: "Content" },
    { key: "backgroundColor", label: "Background", type: "color", group: "Appearance" },
    { key: "borderColor", label: "Border", type: "color", group: "Appearance" },
    { key: "labelColor", label: "Label Color", type: "color", group: "Appearance" },
    { key: "valueColor", label: "Value Color", type: "color", group: "Appearance" },
    { key: "positiveColor", label: "Positive Color", type: "color", group: "Appearance" },
    { key: "negativeColor", label: "Negative Color", type: "color", group: "Appearance" },
    { key: "valueSize", label: "Value Size", type: "slider", group: "Typography", min: 20, max: 48, step: 1, unit: "px" },
    { key: "borderRadius", label: "Border Radius", type: "slider", group: "Shape", min: 0, max: 32, step: 1, unit: "px" },
    { key: "padding", label: "Padding", type: "slider", group: "Layout & Spacing", min: 12, max: 48, step: 1, unit: "px" },
  ],

  contrastPairs: [
    { label: "Label", foreground: "labelColor", background: "backgroundColor" },
    { label: "Value", foreground: "valueColor", background: "backgroundColor" },
    { label: "Positive change", foreground: "positiveColor", background: "backgroundColor", when: { key: "trend", equals: "up" } },
    { label: "Negative change", foreground: "negativeColor", background: "backgroundColor", when: { key: "trend", equals: "down" } },
  ],

  brand: { backgroundColor: "surface", borderColor: "border", labelColor: "muted", valueColor: "text", borderRadius: "radius" },

  presets: [
    { group: "Theme", id: "light", name: "Light", values: { backgroundColor: "#FFFFFF", borderColor: "#E7E5E4", labelColor: "#6B6866", valueColor: "#0C0A09", positiveColor: "#15803D", negativeColor: "#B91C1C" } },
    { group: "Theme", id: "dark", name: "Dark", values: { backgroundColor: "#0C0A09", borderColor: "#292524", labelColor: "#A8A29E", valueColor: "#FAFAF9", positiveColor: "#4ADE80", negativeColor: "#F87171" } },
    { id: "violet", name: "Violet", values: { backgroundColor: "#F5F3FF", borderColor: "#DDD6FE", labelColor: "#6D28D9", valueColor: "#2E1065", positiveColor: "#15803D", negativeColor: "#B91C1C" } },
    { id: "loss", name: "Loss", values: { label: "Churn rate", value: "3.4%", change: "0.6%", changeLabel: "vs last month", trend: "down" } },
  ],
};
