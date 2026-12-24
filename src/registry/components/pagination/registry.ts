import { z } from "zod";

import { hexColor, requiredText } from "../../shared/schema";
import type { ComponentDefinition } from "../../types";

import { Pagination, paginationDefaults, type PaginationConfig } from "./component";

export const pagination: ComponentDefinition<PaginationConfig> = {
  id: "pagination",
  name: "Pagination",
  description: "Page numbers that hold still under the pointer, with a compact version for narrow spaces.",
  category: "navigation",
  tags: ["pagination", "pages", "pager", "previous", "next", "list", "table", "navigation"],
  version: "1.0.0",

  dependencies: [],
  styling: "tailwind",
  clientComponent: true,

  component: Pagination,
  defaults: paginationDefaults,

  schema: z
    .object({
      pageCount: z.number().int().min(1).max(999),
      siblings: z.number().int().min(0).max(3),
      previousLabel: requiredText(20, "Screen readers need a name for this button."),
      nextLabel: requiredText(20, "Screen readers need a name for this button."),
      showLabels: z.boolean(),
      look: z.enum(["filled", "outline"]),
      size: z.number().int().min(32).max(52),
      surfaceColor: hexColor,
      textColor: hexColor,
      accentColor: hexColor,
      onAccentColor: hexColor,
      borderColor: hexColor,
      borderRadius: z.number().int().min(0).max(26),
    })
    .strict(),

  controls: [
    { key: "pageCount", label: "Pages", type: "number", group: "Content", min: 1, max: 999, step: 1 },
    {
      key: "siblings",
      label: "Neighbors",
      type: "slider",
      group: "Content",
      min: 0,
      max: 3,
      step: 1,
      description: "Pages shown on each side of the current one.",
    },
    { key: "previousLabel", label: "Previous Label", type: "text", group: "Content" },
    { key: "nextLabel", label: "Next Label", type: "text", group: "Content" },
    {
      key: "showLabels",
      label: "Show Labels",
      type: "boolean",
      group: "Content",
      description: "Off shows arrows only; screen readers still hear them.",
    },
    {
      key: "look",
      label: "Current Page",
      type: "select",
      group: "Appearance",
      options: [
        { label: "Filled", value: "filled" },
        { label: "Outline", value: "outline" },
      ],
    },
    { key: "surfaceColor", label: "Surface", type: "color", group: "Appearance" },
    { key: "textColor", label: "Text", type: "color", group: "Appearance" },
    { key: "accentColor", label: "Accent", type: "color", group: "Appearance" },
    { key: "onAccentColor", label: "On Accent", type: "color", group: "Appearance" },
    { key: "borderColor", label: "Border", type: "color", group: "Appearance" },
    {
      key: "borderRadius",
      label: "Border Radius",
      type: "slider",
      group: "Shape",
      min: 0,
      max: 26,
      step: 1,
      unit: "px",
    },
    { key: "size", label: "Size", type: "slider", group: "Shape", min: 32, max: 52, step: 1, unit: "px" },
  ],

  contrastPairs: [
    { label: "Page numbers", foreground: "textColor", background: "surfaceColor" },
    { label: "Current page", foreground: "onAccentColor", background: "accentColor" },
    { label: "Current page outline", foreground: "accentColor", background: "surfaceColor", kind: "graphic" },
  ],

  brand: {
    surfaceColor: "surface",
    textColor: "text",
    accentColor: "primary",
    onAccentColor: "onPrimary",
    borderColor: "border",
    borderRadius: "radius",
  },

  presets: [
    { group: "Style", id: "filled", name: "Filled", values: { look: "filled", borderRadius: 8, showLabels: true } },
    { group: "Style", id: "outline", name: "Outline", values: { look: "outline", borderRadius: 8, showLabels: true } },
    { group: "Style", id: "round", name: "Round", values: { look: "filled", borderRadius: 26, showLabels: false } },
    {
      group: "Theme",
      id: "light",
      name: "Light",
      values: {
        surfaceColor: "#FFFFFF",
        textColor: "#1C1917",
        accentColor: "#1C1917",
        onAccentColor: "#FFFFFF",
        borderColor: "#D6D3D1",
      },
    },
    {
      group: "Theme",
      id: "dark",
      name: "Dark",
      values: {
        surfaceColor: "#1C1917",
        textColor: "#F5F5F4",
        accentColor: "#F5F5F4",
        onAccentColor: "#1C1917",
        borderColor: "#57534E",
      },
    },
  ],
};
