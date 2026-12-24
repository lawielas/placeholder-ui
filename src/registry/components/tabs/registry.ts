import { z } from "zod";

import { hexColor, listOf, requiredText } from "../../shared/schema";
import type { ComponentDefinition } from "../../types";

import { Tabs, tabsDefaults, type TabsConfig } from "./component";

export const tabs: ComponentDefinition<TabsConfig> = {
  id: "tabs",
  name: "Tabs",
  description: "Keyboard-accessible tabs with a sliding indicator and three styles.",
  category: "navigation",
  tags: ["tabs", "navigation", "tablist", "segmented control"],
  version: "1.0.1",

  dependencies: [],
  styling: "tailwind",
  clientComponent: true,

  component: Tabs,
  defaults: tabsDefaults,

  schema: z
    .object({
      labels: listOf(requiredText(30), 2, 6, "tab"),
      variant: z.enum(["underline", "pills", "segmented"]),
      accentColor: hexColor,
      textColor: hexColor,
      mutedColor: hexColor,
      trackColor: hexColor,
      fontSize: z.number().int().min(12).max(18),
      borderRadius: z.number().int().min(0).max(20),
      animate: z.boolean(),
    })
    .strict(),

  controls: [
    { key: "labels", label: "Tabs", type: "list", group: "Content", itemLabel: "Tab", min: 2, max: 6, newItem: "New tab" },
    {
      key: "variant",
      label: "Style",
      type: "select",
      group: "Appearance",
      options: [
        { label: "Underline", value: "underline" },
        { label: "Pills", value: "pills" },
        { label: "Segmented", value: "segmented" },
      ],
    },
    { key: "accentColor", label: "Accent", type: "color", group: "Appearance" },
    { key: "textColor", label: "Active Text", type: "color", group: "Appearance" },
    { key: "mutedColor", label: "Inactive Text", type: "color", group: "Appearance" },
    {
      key: "trackColor",
      label: "Track Color",
      type: "color",
      group: "Appearance",
      visibleWhen: { key: "variant", equals: "segmented" },
    },
    { key: "fontSize", label: "Font Size", type: "slider", group: "Typography", min: 12, max: 18, step: 1, unit: "px" },
    { key: "borderRadius", label: "Border Radius", type: "slider", group: "Shape", min: 0, max: 20, step: 1, unit: "px" },
    { key: "animate", label: "Slide Indicator", type: "boolean", group: "Animation" },
  ],

  brand: { accentColor: "primary", textColor: "text", mutedColor: "muted", borderRadius: "radius" },

  explainer: {
    summary: "The WAI-ARIA tabs pattern with a sliding indicator.",
    steps: [
      {
        title: "One Tab stop, arrows inside",
        body: "Only the active tab is in the Tab order. Left and Right move between tabs, Home and End jump to the ends, and each panel is labelled by its tab.",
        diagram: "arrow-keys",
        code: "role=\"tablist\" · role=\"tab\" aria-selected · role=\"tabpanel\"",
      },
      {
        title: "Motion that respects people",
        body: "The indicator slides between tabs, or jumps instantly when reduced motion is on.",
        diagram: "reduced-motion",
      },
    ],
  },

  presets: [
    { id: "underline", name: "Underline", values: { variant: "underline", accentColor: "#6D28D9" } },
    { id: "pills", name: "Pills", values: { variant: "pills", accentColor: "#6D28D9", borderRadius: 20 } },
    { id: "segmented", name: "Segmented", values: { variant: "segmented", trackColor: "#F5F5F4", borderRadius: 8 } },
    { id: "ocean", name: "Ocean", values: { variant: "underline", accentColor: "#0369A1", textColor: "#0F172A", mutedColor: "#64748B" } },
  ],
};
