import { z } from "zod";

import { hexColor, listOf, requiredText } from "../../shared/schema";
import type { ComponentDefinition } from "../../types";

import { TagInput, tagInputDefaults, type TagInputConfig } from "./component";

export const tagInput: ComponentDefinition<TagInputConfig> = {
  id: "tag-input",
  name: "Tag Input",
  description: "Type and press Enter to add tags that pop in; Backspace removes them.",
  category: "forms",
  tags: ["tags", "chips", "input", "multi", "keywords", "form", "creative"],
  version: "1.0.0",

  dependencies: [],
  styling: "tailwind",
  clientComponent: true,

  component: TagInput,
  defaults: tagInputDefaults,

  schema: z
    .object({
      label: z.string().min(1).max(40),
      initialTags: listOf(requiredText(30), 0, 20, "tag"),
      placeholder: z.string().max(40),
      maxTags: z.number().int().min(1).max(20),
      tagColor: hexColor,
      tagTextColor: hexColor,
      textColor: hexColor,
      labelColor: hexColor,
      backgroundColor: hexColor,
      borderColor: hexColor,
      accentColor: hexColor,
      borderRadius: z.number().int().min(0).max(24),
      width: z.number().int().min(240).max(560),
    })
    .strict(),

  controls: [
    { key: "label", label: "Label", type: "text", group: "Content" },
    { key: "initialTags", label: "Starting Tags", type: "list", group: "Content", itemLabel: "Tag", min: 0, max: 20, newItem: "New tag" },
    { key: "placeholder", label: "Placeholder", type: "text", group: "Content" },
    { key: "maxTags", label: "Max Tags", type: "slider", group: "Behavior", min: 1, max: 20, step: 1 },
    { key: "tagColor", label: "Tag Background", type: "color", group: "Appearance" },
    { key: "tagTextColor", label: "Tag Text", type: "color", group: "Appearance" },
    { key: "accentColor", label: "Focus Color", type: "color", group: "Appearance" },
    { key: "textColor", label: "Input Text", type: "color", group: "Appearance" },
    { key: "labelColor", label: "Label Color", type: "color", group: "Appearance" },
    { key: "backgroundColor", label: "Background", type: "color", group: "Appearance" },
    { key: "borderColor", label: "Border", type: "color", group: "Appearance" },
    { key: "borderRadius", label: "Border Radius", type: "slider", group: "Shape", min: 0, max: 24, step: 1, unit: "px" },
    { key: "width", label: "Max Width", type: "slider", group: "Layout & Spacing", min: 240, max: 560, step: 10, unit: "px" },
  ],

  contrastPairs: [
    { label: "Tag text", foreground: "tagTextColor", background: "tagColor" },
    { label: "Input text", foreground: "textColor", background: "backgroundColor" },
    { label: "Label and hint", foreground: "labelColor", background: "backgroundColor" },
  ],

  brand: { textColor: "text", labelColor: "muted", backgroundColor: "surface", borderColor: "border", accentColor: "primary", borderRadius: "radius" },

  presets: [
    { id: "violet", name: "Violet", values: { tagColor: "#EDE9FE", tagTextColor: "#5B21B6", accentColor: "#7C3AED" } },
    { id: "mint", name: "Mint", values: { tagColor: "#D1FAE5", tagTextColor: "#065F46", accentColor: "#059669" } },
    { id: "ink", name: "Ink", values: { tagColor: "#18181B", tagTextColor: "#FAFAFA", accentColor: "#18181B" } },
    { group: "Theme", id: "light", name: "Light", values: { backgroundColor: "#FFFFFF", textColor: "#0C0A09", labelColor: "#44403C", borderColor: "#D6D3D1", tagColor: "#EDE9FE", tagTextColor: "#5B21B6", accentColor: "#7C3AED" } },
    { group: "Theme", id: "dark", name: "Dark", values: { backgroundColor: "#18181B", textColor: "#FAFAFA", labelColor: "#D4D4D8", borderColor: "#3F3F46", tagColor: "#3B0764", tagTextColor: "#E9D5FF", accentColor: "#A78BFA" } },
  ],
};
