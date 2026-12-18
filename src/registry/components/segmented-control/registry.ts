import { z } from "zod";

import type { ComponentDefinition } from "../../types";

import {
  SegmentedControl,
  segmentedControlDefaults,
  type SegmentedControlConfig,
} from "./component";

const hexColor = z.string().regex(/^#[0-9a-fA-F]{6}$/);

export const segmentedControl: ComponentDefinition<SegmentedControlConfig> = {
  id: "segmented-control",
  name: "Segmented Control",
  description: "A sliding pill selector built on native radio buttons.",
  category: "forms",
  tags: ["segmented", "toggle", "radio", "switcher", "pills", "form", "creative"],
  version: "1.0.0",

  dependencies: [],
  styling: "tailwind",
  clientComponent: true,

  component: SegmentedControl,
  defaults: segmentedControlDefaults,

  schema: z
    .object({
      label: z.string().min(1).max(40),
      options: z
        .string()
        .max(120)
        .refine((value) => {
          const count = value.split(",").filter((item) => item.trim()).length;
          return count >= 2 && count <= 6;
        }, "List 2 to 6 options, separated by commas."),
      defaultIndex: z.number().int().min(0).max(5),
      size: z.enum(["sm", "md", "lg"]),
      trackColor: hexColor,
      thumbColor: hexColor,
      textColor: hexColor,
      activeTextColor: hexColor,
      borderRadius: z.number().int().min(0).max(24),
      animate: z.boolean(),
    })
    .strict(),

  controls: [
    { key: "label", label: "Group Label", type: "text", group: "Content", description: "Read by screen readers." },
    { key: "options", label: "Options", type: "text", group: "Content", description: "Comma-separated, 2 to 6." },
    { key: "defaultIndex", label: "Selected by Default", type: "slider", group: "Behavior", min: 0, max: 5, step: 1, description: "0 is the first option." },
    {
      key: "size",
      label: "Size",
      type: "select",
      group: "Shape",
      options: [
        { label: "Small", value: "sm" },
        { label: "Medium", value: "md" },
        { label: "Large", value: "lg" },
      ],
    },
    { key: "borderRadius", label: "Border Radius", type: "slider", group: "Shape", min: 0, max: 24, step: 1, unit: "px" },
    { key: "trackColor", label: "Track", type: "color", group: "Appearance" },
    { key: "thumbColor", label: "Selected Pill", type: "color", group: "Appearance" },
    { key: "textColor", label: "Text", type: "color", group: "Appearance" },
    { key: "activeTextColor", label: "Selected Text", type: "color", group: "Appearance" },
    { key: "animate", label: "Slide", type: "boolean", group: "Animation" },
  ],

  contrastPairs: [
    { label: "Options on track", foreground: "textColor", background: "trackColor" },
    { label: "Selected option", foreground: "activeTextColor", background: "thumbColor" },
  ],

  brand: { textColor: "muted", activeTextColor: "text", borderRadius: "radius" },

  presets: [
    { group: "Theme", id: "light", name: "Light", values: { trackColor: "#F4F4F5", thumbColor: "#FFFFFF", textColor: "#52525B", activeTextColor: "#0C0A09" } },
    { id: "violet", name: "Violet", values: { trackColor: "#EDE9FE", thumbColor: "#7C3AED", textColor: "#5B21B6", activeTextColor: "#FFFFFF" } },
    { group: "Theme", id: "dark", name: "Dark", values: { trackColor: "#27272A", thumbColor: "#52525B", textColor: "#D4D4D8", activeTextColor: "#FFFFFF" } },
    { id: "pill", name: "Pill", values: { borderRadius: 24, size: "lg" } },
  ],
};
