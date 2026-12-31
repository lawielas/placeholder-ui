import { z } from "zod";

import { hexColor, listOf, requiredText } from "../../shared/schema";
import type { ComponentDefinition } from "../../types";

import { FunnelChart, funnelChartDefaults, type FunnelChartConfig } from "./component";

export const funnelChart: ComponentDefinition<FunnelChartConfig> = {
  id: "funnel-chart",
  name: "Funnel Chart",
  description: "How many people make it from one step to the next, with the biggest loss named in words.",
  category: "charts",
  tags: ["chart", "funnel", "conversion", "steps", "drop-off", "sales", "graph", "data", "dashboard"],
  schema: z
    .object({
      stages: listOf(
        z.object({ label: requiredText(30, "Name this step."), value: z.number().min(0, "Values can't be negative.") }).strict(),
        2,
        8,
        "step",
      ),
      title: requiredText(60),
      compact: z.boolean(),
      showDrop: z.boolean(),
      stageHeight: z.number().int().min(48).max(120),
      borderRadius: z.number().int().min(0).max(28),
      accentColor: hexColor,
      surfaceColor: hexColor,
      textColor: hexColor,
      mutedColor: hexColor,
      borderColor: hexColor,
    })
    .strict(),
  controls: [
    { key: "title", label: "Title", group: "Data", type: "text" },
    {
      key: "stages",
      label: "Steps",
      type: "list",
      group: "Data",
      itemLabel: "Step",
      min: 2,
      max: 8,
      fields: [
        { key: "label", label: "Label", type: "text" },
        { key: "value", label: "People", type: "number", min: 0 },
      ],
      newItem: { label: "Renewed", value: 900 },
    },
    { key: "compact", label: "Compact (4.2K)", group: "Numbers", type: "boolean" },
    { key: "showDrop", label: "Compare with Last Step", group: "Numbers", type: "boolean" },
    { key: "stageHeight", label: "Step Height", group: "Chart", type: "slider", min: 48, max: 120, step: 1, unit: "px" },
    { key: "borderRadius", label: "Corner Radius", group: "Chart", type: "slider", min: 0, max: 28, step: 1, unit: "px" },
    { key: "accentColor", label: "Funnel", group: "Colors", type: "color" },
    { key: "surfaceColor", label: "Surface", group: "Colors", type: "color" },
    { key: "textColor", label: "Text", group: "Colors", type: "color" },
    { key: "mutedColor", label: "Muted Text", group: "Colors", type: "color" },
    { key: "borderColor", label: "Lines", group: "Colors", type: "color" },
  ],
  contrastPairs: [
    { label: "Text", foreground: "textColor", background: "surfaceColor" },
    { label: "Muted text", foreground: "mutedColor", background: "surfaceColor" },
    { label: "Funnel", foreground: "accentColor", background: "surfaceColor", kind: "graphic" },
  ],
  brand: {
    surfaceColor: "surface",
    textColor: "text",
    mutedColor: "muted",
    accentColor: "primary",
    borderColor: "border",
    borderRadius: "radius",
  },
  presets: [
    { group: "Example", id: "signup", name: "Sign-up", values: { title: "From visit to customer", stages: funnelChartDefaults.stages } },
    {
      group: "Example",
      id: "hiring",
      name: "Hiring",
      values: {
        title: "Hiring this quarter",
        stages: [
          { label: "Applied", value: 340 },
          { label: "Phone call", value: 62 },
          { label: "Interview", value: 21 },
          { label: "Offer", value: 5 },
          { label: "Joined", value: 4 },
        ],
      },
    },
    {
      group: "Theme",
      id: "light",
      name: "Light",
      values: { surfaceColor: "#FFFFFF", textColor: "#1C1917", mutedColor: "#57534E", accentColor: "#C2410C", borderColor: "#E7E5E4" },
    },
    {
      group: "Theme",
      id: "dark",
      name: "Dark",
      values: { surfaceColor: "#1C1917", textColor: "#F5F5F4", mutedColor: "#A8A29E", accentColor: "#FDBA74", borderColor: "#44403C" },
    },
  ],

  version: "1.0.0",
  dependencies: [],
  styling: "tailwind",
  clientComponent: false,
  component: FunnelChart,
  defaults: funnelChartDefaults,
};
