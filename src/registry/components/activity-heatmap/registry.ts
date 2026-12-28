import { z } from "zod";

import { hexColor, listOf, requiredText } from "../../shared/schema";
import type { ComponentDefinition } from "../../types";

import { ActivityHeatmap, activityHeatmapDefaults, type ActivityHeatmapConfig } from "./component";

export const activityHeatmap: ComponentDefinition<ActivityHeatmapConfig> = {
  id: "activity-heatmap",
  name: "Activity Heatmap",
  description: "Shows when or where something happens most. A real table, with text that stays readable on every shade.",
  category: "charts",
  tags: ["chart", "heatmap", "activity", "calendar", "matrix", "hours", "graph", "data", "dashboard"],
  schema: z
    .object({
      data: listOf(
        z
          .object({
            label: requiredText(12, "Label this row."),
            values: z.array(z.number().min(0, "Values can't be negative.")).min(1).max(12),
          })
          .strict(),
        1,
        12,
        "row",
      ),
      columns: listOf(requiredText(10, "Name this column."), 2, 12, "column"),
      title: requiredText(60),
      unit: z.string().max(16),
      showValues: z.boolean(),
      lessLabel: z.string().max(16),
      moreLabel: z.string().max(16),
      cellHeight: z.number().int().min(16).max(64),
      gap: z.number().int().min(0).max(10),
      cellRadius: z.number().int().min(0).max(24),
      borderRadius: z.number().int().min(0).max(28),
      lowColor: hexColor,
      highColor: hexColor,
      surfaceColor: hexColor,
      textColor: hexColor,
      mutedColor: hexColor,
    })
    .strict(),
  controls: [
    { key: "title", label: "Title", group: "Data", type: "text" },
    {
      key: "data",
      label: "Rows",
      type: "list",
      group: "Data",
      itemLabel: "Row",
      min: 1,
      max: 12,
      fields: [
        { key: "label", label: "Label", type: "text" },
        { key: "values", label: "Values", type: "numbers", namesFrom: "columns" },
      ],
      newItem: { label: "New", values: [10, 20, 30, 20, 10, 5] },
    },
    { key: "columns", label: "Columns", type: "list", group: "Data", itemLabel: "Column", min: 2, max: 12, newItem: "Late" },
    { key: "unit", label: "Unit", group: "Data", type: "text", description: "Said when you point at a cell." },
    { key: "showValues", label: "Show Values", group: "Chart", type: "boolean", description: "Screen readers always get them." },
    { key: "lessLabel", label: "Low Label", group: "Chart", type: "text" },
    { key: "moreLabel", label: "High Label", group: "Chart", type: "text" },
    { key: "cellHeight", label: "Cell Height", group: "Chart", type: "slider", min: 16, max: 64, step: 1, unit: "px" },
    { key: "gap", label: "Gap", group: "Chart", type: "slider", min: 0, max: 10, step: 1, unit: "px" },
    { key: "cellRadius", label: "Cell Radius", group: "Chart", type: "slider", min: 0, max: 24, step: 1, unit: "px" },
    { key: "borderRadius", label: "Corner Radius", group: "Chart", type: "slider", min: 0, max: 28, step: 1, unit: "px" },
    { key: "lowColor", label: "Low", group: "Colors", type: "color" },
    { key: "highColor", label: "High", group: "Colors", type: "color" },
    { key: "surfaceColor", label: "Surface", group: "Colors", type: "color" },
    { key: "textColor", label: "Text", group: "Colors", type: "color" },
    { key: "mutedColor", label: "Muted Text", group: "Colors", type: "color" },
  ],
  contrastPairs: [
    { label: "Text", foreground: "textColor", background: "surfaceColor" },
    { label: "Muted text", foreground: "mutedColor", background: "surfaceColor" },
    { label: "Low to high", foreground: "highColor", background: "lowColor", kind: "graphic" },
  ],
  brand: { surfaceColor: "surface", textColor: "text", mutedColor: "muted", borderRadius: "radius" },
  presets: [
    { group: "Color", id: "blue", name: "Blue", values: { lowColor: "#EFF6FF", highColor: "#1E40AF" } },
    { group: "Color", id: "green", name: "Green", values: { lowColor: "#ECFDF5", highColor: "#065F46" } },
    { group: "Color", id: "ember", name: "Ember", values: { lowColor: "#FFF7ED", highColor: "#9A3412" } },
    {
      group: "Theme",
      id: "light",
      name: "Light",
      values: { surfaceColor: "#FFFFFF", textColor: "#1C1917", mutedColor: "#57534E", lowColor: "#EFF6FF", highColor: "#1E40AF" },
    },
    {
      group: "Theme",
      id: "dark",
      name: "Dark",
      values: { surfaceColor: "#1C1917", textColor: "#F5F5F4", mutedColor: "#A8A29E", lowColor: "#1E293B", highColor: "#7DD3FC" },
    },
  ],

  version: "1.0.0",
  dependencies: [],
  styling: "tailwind",
  clientComponent: false,
  component: ActivityHeatmap,
  defaults: activityHeatmapDefaults,
};
