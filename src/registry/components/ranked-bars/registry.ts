import { z } from "zod";

import { hexColor, href, listOf, requiredText } from "../../shared/schema";
import type { ComponentDefinition } from "../../types";

import { RankedBars, rankedBarsDefaults, type RankedBarsConfig } from "./component";

export const rankedBars: ComponentDefinition<RankedBarsConfig> = {
  id: "ranked-bars",
  name: "Ranked Bars",
  description: "Horizontal bars for comparing named things: long labels fit, every value is text, and no script is needed.",
  category: "charts",
  tags: ["chart", "bar", "horizontal", "ranking", "leaderboard", "top", "graph", "data", "dashboard"],
  schema: z
    .object({
      data: listOf(
        z
          .object({
            label: requiredText(60, "Label this row."),
            value: z.number().min(0, "Values can't be negative."),
            href: z.union([z.literal(""), href]),
          })
          .strict(),
        1,
        12,
        "row",
      ),
      title: requiredText(60),
      sort: z.enum(["highest", "as listed"]),
      highlight: z.enum(["all", "first"]),
      showShare: z.boolean(),
      prefix: z.string().max(3),
      suffix: z.string().max(6),
      compact: z.boolean(),
      animate: z.boolean(),
      barHeight: z.number().int().min(4).max(24),
      surfaceColor: hexColor,
      textColor: hexColor,
      mutedColor: hexColor,
      accentColor: hexColor,
      trackColor: hexColor,
      borderRadius: z.number().int().min(0).max(28),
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
        { key: "value", label: "Value", type: "number", min: 0 },
        { key: "href", label: "Link", type: "text", description: "Optional." },
      ],
      newItem: { label: "/new-page", value: 1000, href: "" },
    },
    {
      key: "sort",
      label: "Order",
      group: "Data",
      type: "select",
      options: [
        { label: "Highest first", value: "highest" },
        { label: "As listed", value: "as listed" },
      ],
    },
    {
      key: "highlight",
      label: "Emphasis",
      group: "Chart",
      type: "select",
      options: [
        { label: "All bars", value: "all" },
        { label: "First bar", value: "first" },
      ],
    },
    { key: "showShare", label: "Share of Total", group: "Numbers", type: "boolean" },
    { key: "prefix", label: "Prefix", group: "Numbers", type: "text", description: "e.g. $" },
    { key: "suffix", label: "Suffix", group: "Numbers", type: "text", description: "e.g. h" },
    { key: "compact", label: "Compact (4.2K)", group: "Numbers", type: "boolean" },
    { key: "animate", label: "Grow In", group: "Chart", type: "boolean" },
    { key: "barHeight", label: "Bar Height", group: "Chart", type: "slider", min: 4, max: 24, step: 1, unit: "px" },
    { key: "surfaceColor", label: "Surface", group: "Colors", type: "color" },
    { key: "textColor", label: "Text", group: "Colors", type: "color" },
    { key: "mutedColor", label: "Muted Text", group: "Colors", type: "color" },
    { key: "accentColor", label: "Bars", group: "Colors", type: "color" },
    { key: "trackColor", label: "Track", group: "Colors", type: "color" },
    { key: "borderRadius", label: "Corner Radius", group: "Chart", type: "slider", min: 0, max: 28, step: 1, unit: "px" },
  ],
  contrastPairs: [
    { label: "Text", foreground: "textColor", background: "surfaceColor" },
    { label: "Muted text", foreground: "mutedColor", background: "surfaceColor" },
    { label: "Bars", foreground: "accentColor", background: "trackColor", kind: "graphic" },
  ],
  brand: {
    surfaceColor: "surface",
    textColor: "text",
    mutedColor: "muted",
    accentColor: "primary",
    trackColor: "border",
    borderRadius: "radius",
  },
  presets: [
    {
      group: "Example",
      id: "pages",
      name: "Pages",
      values: { title: "Top pages this week", data: rankedBarsDefaults.data, highlight: "all", prefix: "", compact: false },
    },
    {
      group: "Example",
      id: "sales",
      name: "Sales",
      values: {
        title: "Sales by region",
        highlight: "first",
        prefix: "$",
        compact: true,
        data: [
          { label: "Northern Europe", value: 482000, href: "" },
          { label: "North America", value: 391000, href: "" },
          { label: "Southeast Asia", value: 214500, href: "" },
          { label: "Latin America", value: 98200, href: "" },
        ],
      },
    },
    {
      group: "Theme",
      id: "light",
      name: "Light",
      values: { surfaceColor: "#FFFFFF", textColor: "#1C1917", mutedColor: "#57534E", accentColor: "#0F766E", trackColor: "#E7E5E4" },
    },
    {
      group: "Theme",
      id: "dark",
      name: "Dark",
      values: { surfaceColor: "#1C1917", textColor: "#F5F5F4", mutedColor: "#A8A29E", accentColor: "#5EEAD4", trackColor: "#44403C" },
    },
  ],

  version: "1.0.0",
  dependencies: [],
  styling: "tailwind",
  clientComponent: false,
  component: RankedBars,
  defaults: rankedBarsDefaults,
};
