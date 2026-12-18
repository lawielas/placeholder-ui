import { z } from "zod";

import type { ComponentDefinition } from "../../types";

import { Tabs, tabsDefaults, type TabsConfig } from "./component";

const hexColor = z.string().regex(/^#[0-9a-fA-F]{6}$/);

export const tabs: ComponentDefinition<TabsConfig> = {
  id: "tabs",
  name: "Tabs",
  description: "Keyboard-accessible tabs with a sliding indicator and three styles.",
  category: "navigation",
  tags: ["tabs", "navigation", "tablist", "segmented control"],
  version: "1.0.0",

  dependencies: [],
  styling: "tailwind",
  clientComponent: true,

  component: Tabs,
  defaults: tabsDefaults,

  schema: z
    .object({
      labels: z
        .string()
        .max(120)
        .refine((value) => {
          const count = value.split(",").filter((item) => item.trim()).length;
          return count >= 2 && count <= 6;
        }, "List 2 to 6 tabs, separated by commas."),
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
    {
      key: "labels",
      label: "Tabs",
      type: "text",
      group: "Content",
      description: "Comma-separated, 2 to 6 tabs.",
    },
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

  presets: [
    { id: "underline", name: "Underline", values: { variant: "underline", accentColor: "#6D28D9" } },
    { id: "pills", name: "Pills", values: { variant: "pills", accentColor: "#6D28D9", borderRadius: 20 } },
    { id: "segmented", name: "Segmented", values: { variant: "segmented", trackColor: "#F5F5F4", borderRadius: 8 } },
    { id: "ocean", name: "Ocean", values: { variant: "underline", accentColor: "#0369A1", textColor: "#0F172A", mutedColor: "#64748B" } },
  ],
};
