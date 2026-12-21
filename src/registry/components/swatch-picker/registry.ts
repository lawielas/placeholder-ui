import { z } from "zod";

import { hexColor, listOf, requiredText } from "../../shared/schema";
import type { ComponentDefinition } from "../../types";

import { SwatchPicker, swatchPickerDefaults, type SwatchPickerConfig } from "./component";

export const swatchPicker: ComponentDefinition<SwatchPickerConfig> = {
  id: "swatch-picker",
  name: "Swatch Picker",
  description: "Pick a color from swatches, with an animated check that stays visible on any color.",
  category: "forms",
  tags: ["color", "swatch", "picker", "radio", "palette", "variant", "form"],
  version: "1.0.0",

  dependencies: [],
  styling: "tailwind",
  clientComponent: true,

  component: SwatchPicker,
  defaults: swatchPickerDefaults,

  schema: z
    .object({
      label: z.string().trim().min(1, "The group needs a label.").max(30),
      swatches: listOf(z.object({ name: requiredText(24, "Name this color; screen readers say it."), hex: hexColor }).strict(), 2, 12, "swatch"),
      defaultIndex: z.number().int().min(1).max(12),
      shape: z.enum(["circle", "rounded"]),
      size: z.number().int().min(24).max(56),
      showName: z.boolean(),
      textColor: hexColor,
      ringColor: hexColor,
    })
    .strict(),

  controls: [
    { key: "label", label: "Label", type: "text", group: "Content" },
    {
      key: "swatches",
      label: "Swatches",
      type: "list",
      group: "Content",
      itemLabel: "Swatch",
      min: 2,
      max: 12,
      fields: [
        { key: "name", label: "Name", type: "text", description: "What screen readers say." },
        { key: "hex", label: "Color", type: "color" },
      ],
      newItem: { name: "Teal", hex: "#0D9488" },
    },
    { key: "defaultIndex", label: "Selected at Start", type: "number", group: "Content", min: 1, max: 12, step: 1 },
    { key: "showName", label: "Show Color Name", type: "boolean", group: "Content" },
    {
      key: "shape",
      label: "Shape",
      type: "select",
      group: "Appearance",
      options: [
        { label: "Circle", value: "circle" },
        { label: "Rounded square", value: "rounded" },
      ],
    },
    { key: "size", label: "Size", type: "slider", group: "Appearance", min: 24, max: 56, step: 1, unit: "px" },
    { key: "textColor", label: "Text Color", type: "color", group: "Appearance" },
    { key: "ringColor", label: "Selection Ring", type: "color", group: "Appearance" },
  ],

  brand: { textColor: "text", ringColor: "text" },

  presets: [
    { id: "brand", name: "Brand colors", values: { swatches: swatchPickerDefaults.swatches, shape: "circle" } },
    {
      id: "product",
      name: "Product finish",
      values: { label: "Finish", swatches: [
        { name: "Midnight", hex: "#1E293B" },
        { name: "Starlight", hex: "#F5F0E6" },
        { name: "Sierra blue", hex: "#9BB5CE" },
        { name: "Gold", hex: "#E3C9A1" },
        { name: "Forest", hex: "#2F4F3A" },
      ], shape: "rounded", size: 40, defaultIndex: 2 },
    },
    {
      id: "pastel",
      name: "Pastels",
      values: { swatches: [
        { name: "Lavender", hex: "#DDD6FE" },
        { name: "Sky", hex: "#BAE6FD" },
        { name: "Mint", hex: "#BBF7D0" },
        { name: "Butter", hex: "#FEF08A" },
        { name: "Peach", hex: "#FED7AA" },
        { name: "Blush", hex: "#FECDD3" },
      ], size: 32 },
    },
  ],
};
