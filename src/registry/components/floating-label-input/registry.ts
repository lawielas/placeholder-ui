import { z } from "zod";

import type { ComponentDefinition } from "../../types";

import {
  FloatingLabelInput,
  floatingLabelInputDefaults,
  type FloatingLabelInputConfig,
} from "./component";

const hexColor = z.string().regex(/^#[0-9a-fA-F]{6}$/);

export const floatingLabelInput: ComponentDefinition<FloatingLabelInputConfig> = {
  id: "floating-label-input",
  name: "Floating Label Input",
  description: "A text field whose label floats above the value on focus.",
  category: "forms",
  tags: ["input", "form", "text field", "label"],
  version: "1.0.0",

  dependencies: [],
  styling: "tailwind",
  clientComponent: true,

  component: FloatingLabelInput,
  defaults: floatingLabelInputDefaults,

  schema: z
    .object({
      label: z.string().min(1).max(40),
      type: z.enum(["text", "email", "password", "search"]),
      helperText: z.string().max(80),
      accentColor: hexColor,
      borderColor: hexColor,
      backgroundColor: hexColor,
      textColor: hexColor,
      labelColor: hexColor,
      borderRadius: z.number().int().min(0).max(20),
      width: z.number().int().min(200).max(480),
    })
    .strict(),

  controls: [
    { key: "label", label: "Label", type: "text", group: "Content" },
    {
      key: "type",
      label: "Input Type",
      type: "select",
      group: "Content",
      options: [
        { label: "Text", value: "text" },
        { label: "Email", value: "email" },
        { label: "Password", value: "password" },
        { label: "Search", value: "search" },
      ],
    },
    { key: "helperText", label: "Helper Text", type: "text", group: "Content", description: "Leave empty to hide." },
    { key: "accentColor", label: "Focus Color", type: "color", group: "Appearance" },
    { key: "borderColor", label: "Border", type: "color", group: "Appearance" },
    { key: "backgroundColor", label: "Background", type: "color", group: "Appearance" },
    { key: "textColor", label: "Text Color", type: "color", group: "Appearance" },
    { key: "labelColor", label: "Label Color", type: "color", group: "Appearance" },
    { key: "borderRadius", label: "Border Radius", type: "slider", group: "Shape", min: 0, max: 20, step: 1, unit: "px" },
    { key: "width", label: "Max Width", type: "slider", group: "Layout & Spacing", min: 200, max: 480, step: 10, unit: "px" },
  ],

  contrastPairs: [
    { label: "Input text", foreground: "textColor", background: "backgroundColor" },
    { label: "Label and helper", foreground: "labelColor", background: "backgroundColor" },
  ],

  brand: { accentColor: "primary", borderColor: "border", backgroundColor: "surface", textColor: "text", labelColor: "muted", borderRadius: "radius" },

  presets: [
    { id: "violet", name: "Violet", values: { accentColor: "#6D28D9", borderColor: "#D6D3D1", backgroundColor: "#FFFFFF", textColor: "#0C0A09", labelColor: "#6B6866" } },
    { id: "ocean", name: "Ocean", values: { accentColor: "#0369A1", borderColor: "#CBD5E1", backgroundColor: "#FFFFFF", textColor: "#0F172A", labelColor: "#64748B" } },
    { group: "Theme", id: "light", name: "Light", values: { accentColor: "#6D28D9", borderColor: "#D6D3D1", backgroundColor: "#FFFFFF", textColor: "#0C0A09", labelColor: "#6B6866" } },
    { group: "Theme", id: "dark", name: "Dark", values: { accentColor: "#A78BFA", borderColor: "#3F3F46", backgroundColor: "#18181B", textColor: "#FAFAFA", labelColor: "#A1A1AA" } },
    { id: "password", name: "Password", values: { label: "Password", type: "password", helperText: "At least 8 characters." } },
  ],
};
