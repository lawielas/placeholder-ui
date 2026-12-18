import { z } from "zod";

import type { ComponentDefinition } from "../../types";

import { StarRating, starRatingDefaults, type StarRatingConfig } from "./component";

const hexColor = z.string().regex(/^#[0-9a-fA-F]{6}$/);

export const starRating: ComponentDefinition<StarRatingConfig> = {
  id: "star-rating",
  name: "Star Rating",
  description: "A rating input with hover preview and a springy pop, built on native radios.",
  category: "forms",
  tags: ["rating", "stars", "review", "feedback", "radio", "form", "creative"],
  version: "1.0.0",

  dependencies: [],
  styling: "tailwind",
  clientComponent: true,

  component: StarRating,
  defaults: starRatingDefaults,

  schema: z
    .object({
      label: z.string().min(1).max(60),
      max: z.number().int().min(3).max(10),
      defaultValue: z.number().int().min(0).max(10),
      icon: z.enum(["star", "heart"]),
      size: z.number().int().min(16).max(56),
      activeColor: hexColor,
      inactiveColor: hexColor,
      labelColor: hexColor,
      showValue: z.boolean(),
    })
    .strict(),

  controls: [
    { key: "label", label: "Label", type: "text", group: "Content" },
    { key: "max", label: "Number of Icons", type: "slider", group: "Behavior", min: 3, max: 10, step: 1 },
    { key: "defaultValue", label: "Starting Rating", type: "slider", group: "Behavior", min: 0, max: 10, step: 1, description: "Capped at the number of icons." },
    { key: "showValue", label: "Show Value", type: "boolean", group: "Behavior" },
    {
      key: "icon",
      label: "Icon",
      type: "select",
      group: "Appearance",
      options: [
        { label: "Star", value: "star" },
        { label: "Heart", value: "heart" },
      ],
    },
    { key: "activeColor", label: "Active Color", type: "color", group: "Appearance" },
    { key: "inactiveColor", label: "Inactive Color", type: "color", group: "Appearance" },
    { key: "labelColor", label: "Label Color", type: "color", group: "Appearance" },
    { key: "size", label: "Icon Size", type: "slider", group: "Shape", min: 16, max: 56, step: 1, unit: "px" },
  ],

  brand: { labelColor: "muted" },

  presets: [
    { id: "gold", name: "Gold stars", values: { icon: "star", activeColor: "#F59E0B" } },
    { id: "hearts", name: "Hearts", values: { icon: "heart", activeColor: "#E11D48", inactiveColor: "#FBCFE8" } },
    { id: "ten", name: "Out of 10", values: { max: 10, size: 24, defaultValue: 7 } },
  ],
};
