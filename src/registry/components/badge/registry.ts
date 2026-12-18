import { z } from "zod";

import type { ComponentDefinition } from "../../types";

import { Badge, badgeDefaults, type BadgeConfig } from "./component";

const hexColor = z.string().regex(/^#[0-9a-fA-F]{6}$/);

export const badge: ComponentDefinition<BadgeConfig> = {
  id: "badge",
  name: "Badge",
  description: "A small label for status, counts or categories, with an optional live dot.",
  category: "elements",
  tags: ["badge", "tag", "label", "chip", "status", "pill", "live", "element"],
  version: "1.0.0",

  dependencies: [],
  styling: "tailwind",
  clientComponent: false,

  component: Badge,
  defaults: badgeDefaults,

  schema: z
    .object({
      label: z.string().trim().min(1, "The badge needs a label.").max(30),
      variant: z.enum(["solid", "soft", "outline"]),
      color: hexColor,
      textColor: hexColor,
      softColor: hexColor,
      size: z.enum(["sm", "md", "lg"]),
      shape: z.enum(["pill", "rounded"]),
      dot: z.enum(["none", "static", "pulse"]),
    })
    .strict(),

  controls: [
    { key: "label", label: "Label", type: "text", group: "Content" },
    {
      key: "dot",
      label: "Dot",
      type: "select",
      group: "Content",
      description: "Decorative: say what it means in the label, e.g. “Live”.",
      options: [
        { label: "None", value: "none" },
        { label: "Dot", value: "static" },
        { label: "Pulsing dot", value: "pulse" },
      ],
    },
    {
      key: "variant",
      label: "Style",
      type: "select",
      group: "Appearance",
      options: [
        { label: "Soft", value: "soft" },
        { label: "Solid", value: "solid" },
        { label: "Outline", value: "outline" },
      ],
    },
    { key: "color", label: "Color", type: "color", group: "Appearance" },
    { key: "textColor", label: "Text on Solid", type: "color", group: "Appearance", visibleWhen: { key: "variant", equals: "solid" } },
    { key: "softColor", label: "Soft Background", type: "color", group: "Appearance", visibleWhen: { key: "variant", equals: "soft" } },
    {
      key: "size",
      label: "Size",
      type: "select",
      group: "Layout & Spacing",
      options: [
        { label: "Small", value: "sm" },
        { label: "Medium", value: "md" },
        { label: "Large", value: "lg" },
      ],
    },
    {
      key: "shape",
      label: "Shape",
      type: "select",
      group: "Shape",
      options: [
        { label: "Pill", value: "pill" },
        { label: "Rounded", value: "rounded" },
      ],
    },
  ],

  contrastPairs: [
    { label: "Solid", foreground: "textColor", background: "color", when: { key: "variant", equals: "solid" } },
    { label: "Soft", foreground: "color", background: "softColor", when: { key: "variant", equals: "soft" } },
  ],

  brand: { color: "primary", textColor: "onPrimary" },

  presets: [
    { id: "new", name: "New", values: { label: "New", variant: "soft", color: "#6D28D9", softColor: "#EDE9FE", dot: "none" } },
    { id: "live", name: "Live", values: { label: "Live", variant: "solid", color: "#DC2626", textColor: "#FFFFFF", dot: "pulse" } },
    { id: "success", name: "Success", values: { label: "Deployed", variant: "soft", color: "#047857", softColor: "#D1FAE5", dot: "static" } },
    { id: "beta", name: "Beta", values: { label: "Beta", variant: "outline", color: "#0369A1", shape: "rounded" } },
  ],
};
