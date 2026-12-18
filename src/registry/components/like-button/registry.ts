import { z } from "zod";

import type { ComponentDefinition } from "../../types";

import { LikeButton, likeButtonDefaults, type LikeButtonConfig } from "./component";

const hexColor = z.string().regex(/^#[0-9a-fA-F]{6}$/);

export const likeButton: ComponentDefinition<LikeButtonConfig> = {
  id: "like-button",
  name: "Like Button",
  description: "A heart toggle with a count that pops and bursts when you like.",
  category: "buttons",
  tags: ["button", "like", "heart", "favorite", "toggle", "count", "social", "burst", "creative"],
  version: "1.0.0",

  dependencies: [],
  styling: "tailwind",
  clientComponent: true,

  component: LikeButton,
  defaults: likeButtonDefaults,

  schema: z
    .object({
      label: z.string().trim().min(1, "Screen readers need a name, e.g. Like.").max(24),
      count: z.number().int().min(0).max(999999),
      showCount: z.boolean(),
      burst: z.boolean(),
      likedColor: hexColor,
      backgroundColor: hexColor,
      textColor: hexColor,
      borderColor: hexColor,
      borderRadius: z.number().int().min(0).max(999),
      fontSize: z.number().int().min(12).max(22),
    })
    .strict(),

  controls: [
    { key: "label", label: "Label", type: "text", group: "Content", description: "Shown when the count is hidden; always read by screen readers." },
    { key: "count", label: "Count", type: "number", group: "Content", min: 0, max: 999999, step: 1 },
    { key: "showCount", label: "Show Count", type: "boolean", group: "Content" },
    { key: "burst", label: "Burst", type: "boolean", group: "Animation" },
    { key: "likedColor", label: "Liked Color", type: "color", group: "Appearance" },
    { key: "backgroundColor", label: "Background", type: "color", group: "Appearance" },
    { key: "textColor", label: "Text Color", type: "color", group: "Appearance" },
    { key: "borderColor", label: "Border", type: "color", group: "Appearance" },
    { key: "borderRadius", label: "Border Radius", type: "slider", group: "Shape", min: 0, max: 999, step: 1, unit: "px" },
    { key: "fontSize", label: "Font Size", type: "slider", group: "Typography", min: 12, max: 22, step: 1, unit: "px" },
  ],

  contrastPairs: [
    { label: "Text", foreground: "textColor", background: "backgroundColor" },
    { label: "Liked heart", foreground: "likedColor", background: "backgroundColor", kind: "graphic" },
  ],

  brand: { backgroundColor: "surface", textColor: "text", borderColor: "border" },

  presets: [
    { id: "rose", name: "Rose", values: { likedColor: "#E11D48", backgroundColor: "#FFFFFF", textColor: "#0C0A09" } },
    { group: "Theme", id: "light", name: "Light", values: { likedColor: "#E11D48", backgroundColor: "#FFFFFF", textColor: "#0C0A09", borderColor: "#D6D3D1" } },
    { group: "Theme", id: "dark", name: "Dark", values: { likedColor: "#FB7185", backgroundColor: "#1C1917", textColor: "#FAFAF9", borderColor: "#44403C" } },
    { id: "violet", name: "Violet", values: { likedColor: "#7C3AED", borderRadius: 12 } },
    { id: "label", name: "Label only", values: { showCount: false, label: "Favorite" } },
  ],
};
