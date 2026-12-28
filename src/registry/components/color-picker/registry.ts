import { z } from "zod";

import { hexColor, listOf, requiredText } from "../../shared/schema";
import type { ComponentDefinition } from "../../types";

import { ColorPicker, colorPickerDefaults, type ColorPickerConfig } from "./component";

export const colorPicker: ComponentDefinition<ColorPickerConfig> = {
  id: "color-picker",
  name: "Color Picker",
  description: "Pick a color by eye, by hex code or from swatches. The square works with touch and the arrow keys too.",
  category: "forms",
  tags: ["color", "picker", "hex", "hue", "swatch", "palette", "theme", "form", "input"],
  schema: z
    .object({
      swatches: listOf(hexColor, 0, 14, "swatch"),
      label: requiredText(40),
      color: hexColor,
      areaHeight: z.number().int().min(100).max(280),
      borderRadius: z.number().int().min(0).max(28),
      surfaceColor: hexColor,
      textColor: hexColor,
      mutedColor: hexColor,
      borderColor: hexColor,
    })
    .strict(),
  controls: [
    { key: "label", label: "Label", group: "Content", type: "text" },
    { key: "color", label: "Starts At", group: "Content", type: "color" },
    {
      key: "swatches",
      label: "Swatches",
      type: "list",
      group: "Content",
      itemLabel: "Swatch",
      min: 0,
      max: 14,
      newItem: "#14B8A6",
      description: "Hex codes, like #14B8A6.",
    },
    { key: "areaHeight", label: "Square Height", group: "Shape", type: "slider", min: 100, max: 280, step: 10, unit: "px" },
    { key: "borderRadius", label: "Corner Radius", group: "Shape", type: "slider", min: 0, max: 28, step: 1, unit: "px" },
    { key: "surfaceColor", label: "Surface", group: "Appearance", type: "color" },
    { key: "textColor", label: "Text", group: "Appearance", type: "color" },
    { key: "mutedColor", label: "Muted Text", group: "Appearance", type: "color" },
    { key: "borderColor", label: "Border", group: "Appearance", type: "color" },
  ],
  contrastPairs: [
    { label: "Text", foreground: "textColor", background: "surfaceColor" },
    { label: "Muted text", foreground: "mutedColor", background: "surfaceColor" },
  ],
  brand: { surfaceColor: "surface", textColor: "text", mutedColor: "muted", borderColor: "border", borderRadius: "radius" },
  presets: [
    { group: "Swatches", id: "bright", name: "Bright", values: { swatches: colorPickerDefaults.swatches, color: "#0EA5E9" } },
    {
      group: "Swatches",
      id: "earth",
      name: "Earth",
      values: { swatches: ["#7C2D12", "#B45309", "#A16207", "#4D7C0F", "#0F766E", "#57534E"], color: "#B45309" },
    },
    {
      group: "Theme",
      id: "light",
      name: "Light",
      values: { surfaceColor: "#FFFFFF", textColor: "#1C1917", mutedColor: "#57534E", borderColor: "#D6D3D1" },
    },
    {
      group: "Theme",
      id: "dark",
      name: "Dark",
      values: { surfaceColor: "#1C1917", textColor: "#F5F5F4", mutedColor: "#A8A29E", borderColor: "#57534E" },
    },
  ],

  version: "1.0.0",
  dependencies: [],
  styling: "tailwind",
  clientComponent: true,
  component: ColorPicker,
  defaults: colorPickerDefaults,
};
