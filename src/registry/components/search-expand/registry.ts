import { z } from "zod";

import type { ComponentDefinition } from "../../types";

import { SearchExpand, searchExpandDefaults, type SearchExpandConfig } from "./component";

const hexColor = z.string().regex(/^#[0-9a-fA-F]{6}$/);

export const searchExpand: ComponentDefinition<SearchExpandConfig> = {
  id: "search-expand",
  name: "Search Expand",
  description: "A search icon that widens into a search bar on hover or click.",
  category: "forms",
  tags: ["search", "input", "expand", "icon button", "navbar", "form", "animated", "creative"],
  version: "1.0.0",

  dependencies: [],
  styling: "tailwind",
  clientComponent: true,

  component: SearchExpand,
  defaults: searchExpandDefaults,

  schema: z
    .object({
      label: z.string().trim().min(1, "Screen readers need a name for the search field.").max(40),
      placeholder: z.string().max(60),
      expandOn: z.enum(["hover", "click"]),
      expandedWidth: z.number().int().min(180).max(480),
      size: z.number().int().min(36).max(56),
      backgroundColor: hexColor,
      textColor: hexColor,
      borderColor: hexColor,
      accentColor: hexColor,
      borderRadius: z.number().int().min(0).max(999),
      fontSize: z.number().int().min(13).max(20),
    })
    .strict(),

  controls: [
    { key: "label", label: "Label", type: "text", group: "Content", description: "The field's name for screen readers, e.g. Search." },
    { key: "placeholder", label: "Placeholder", type: "text", group: "Content" },
    {
      key: "expandOn",
      label: "Expand On",
      type: "select",
      group: "Behavior",
      options: [
        { label: "Hover or click", value: "hover" },
        { label: "Click only", value: "click" },
      ],
    },
    { key: "expandedWidth", label: "Expanded Width", type: "slider", group: "Layout & Spacing", min: 180, max: 480, step: 10, unit: "px" },
    { key: "size", label: "Height", type: "slider", group: "Layout & Spacing", min: 36, max: 56, step: 1, unit: "px" },
    { key: "backgroundColor", label: "Background", type: "color", group: "Appearance" },
    { key: "textColor", label: "Text & Icon", type: "color", group: "Appearance" },
    { key: "borderColor", label: "Border", type: "color", group: "Appearance" },
    { key: "accentColor", label: "Focus Ring", type: "color", group: "Appearance" },
    { key: "borderRadius", label: "Border Radius", type: "slider", group: "Shape", min: 0, max: 999, step: 1, unit: "px" },
    { key: "fontSize", label: "Font Size", type: "slider", group: "Typography", min: 13, max: 20, step: 1, unit: "px" },
  ],

  contrastPairs: [
    { label: "Text on field", foreground: "textColor", background: "backgroundColor" },
    { label: "Focus ring", foreground: "accentColor", background: "backgroundColor", kind: "graphic" },
  ],

  brand: { backgroundColor: "surface", textColor: "text", borderColor: "border", accentColor: "primary" },

  presets: [
    { group: "Theme", id: "light", name: "Light", values: { backgroundColor: "#FFFFFF", textColor: "#0C0A09", borderColor: "#D6D3D1", accentColor: "#6D28D9" } },
    { group: "Theme", id: "dark", name: "Dark", values: { backgroundColor: "#1C1917", textColor: "#FAFAF9", borderColor: "#44403C", accentColor: "#A78BFA" } },
    { id: "square", name: "Square", values: { borderRadius: 10, expandedWidth: 340, accentColor: "#0369A1" } },
    { id: "compact", name: "Compact", values: { size: 36, fontSize: 14, expandedWidth: 220 } },
  ],
};
