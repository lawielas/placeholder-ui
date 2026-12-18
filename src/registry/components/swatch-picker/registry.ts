import { z } from "zod";

import type { ComponentDefinition } from "../../types";

import { SwatchPicker, swatchPickerDefaults, type SwatchPickerConfig } from "./component";

const hexColor = z.string().regex(/^#[0-9a-fA-F]{6}$/);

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
      swatches: z
        .string()
        .max(800)
        .refine((value) => {
          const lines = value.split("\n").filter((line) => line.trim());
          return lines.length >= 2 && lines.length <= 12 && lines.every((line) => /^\s*.{1,24}?\s+#[0-9a-fA-F]{6}\s*$/.test(line));
        }, 'Write 2 to 12 lines as "Name #RRGGBB", e.g. "Violet #7C3AED".'),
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
    { key: "swatches", label: "Swatches", type: "text", multiline: true, group: "Content", description: 'One per line as "Name #RRGGBB". The name is what screen readers say.' },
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
      values: { label: "Finish", swatches: "Midnight #1E293B\nStarlight #F5F0E6\nSierra blue #9BB5CE\nGold #E3C9A1\nForest #2F4F3A", shape: "rounded", size: 40, defaultIndex: 2 },
    },
    {
      id: "pastel",
      name: "Pastels",
      values: { swatches: "Lavender #DDD6FE\nSky #BAE6FD\nMint #BBF7D0\nButter #FEF08A\nPeach #FED7AA\nBlush #FECDD3", size: 32 },
    },
  ],
};
