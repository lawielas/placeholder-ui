import { z } from "zod";

import type { ComponentDefinition } from "../../types";

import { CompareSlider, compareSliderDefaults, type CompareSliderConfig } from "./component";

const hexColor = z.string().regex(/^#[0-9a-fA-F]{6}$/);

/** Empty (use the demo picture), an https:// URL, or a path on your site. */
const imageUrl = z
  .string()
  .max(500)
  .refine((value) => value === "" || /^https:\/\/[^\s"'<>]+$/.test(value) || /^\/[^\s"'<>]*$/.test(value), "Use an https:// URL or a path like /images/after.jpg, or leave empty for the demo picture.");

export const compareSlider: ComponentDefinition<CompareSliderConfig> = {
  id: "compare-slider",
  name: "Compare Slider",
  description: "A before/after image comparison with a draggable divider.",
  category: "cards",
  tags: ["compare", "before after", "slider", "image", "comparison", "drag", "creative"],
  version: "1.0.0",

  dependencies: [],
  styling: "tailwind",
  clientComponent: true,

  component: CompareSlider,
  defaults: compareSliderDefaults,

  schema: z
    .object({
      beforeImage: imageUrl,
      afterImage: imageUrl,
      beforeAlt: z.string().trim().min(1, "Describe the before image for screen readers.").max(160),
      afterAlt: z.string().trim().min(1, "Describe the after image for screen readers.").max(160),
      beforeLabel: z.string().trim().min(1).max(20),
      afterLabel: z.string().trim().min(1).max(20),
      sliderLabel: z.string().trim().min(1, "Screen readers need a name for the slider.").max(60),
      start: z.number().int().min(0).max(100),
      showLabels: z.boolean(),
      aspect: z.enum(["16/9", "4/3", "1/1", "3/4"]),
      width: z.number().int().min(240).max(900),
      handleColor: hexColor,
      borderRadius: z.number().int().min(0).max(32),
    })
    .strict(),

  controls: [
    { key: "beforeImage", label: "Before Image URL", type: "text", group: "Images", description: "Leave empty to use the demo picture." },
    { key: "beforeAlt", label: "Before Description", type: "text", group: "Images" },
    { key: "afterImage", label: "After Image URL", type: "text", group: "Images", description: "Leave empty to use the demo picture." },
    { key: "afterAlt", label: "After Description", type: "text", group: "Images" },
    { key: "showLabels", label: "Labels", type: "boolean", group: "Content" },
    { key: "beforeLabel", label: "Before Label", type: "text", group: "Content" },
    { key: "afterLabel", label: "After Label", type: "text", group: "Content" },
    { key: "sliderLabel", label: "Slider Name", type: "text", group: "Content", description: "What screen readers call the slider." },
    { key: "start", label: "Starting Position", type: "slider", group: "Content", min: 0, max: 100, step: 1, unit: "%" },
    {
      key: "aspect",
      label: "Aspect Ratio",
      type: "select",
      group: "Layout & Spacing",
      options: [
        { label: "16:9", value: "16/9" },
        { label: "4:3", value: "4/3" },
        { label: "Square", value: "1/1" },
        { label: "Portrait 3:4", value: "3/4" },
      ],
    },
    { key: "width", label: "Width", type: "slider", group: "Layout & Spacing", min: 240, max: 900, step: 10, unit: "px" },
    { key: "handleColor", label: "Handle Color", type: "color", group: "Appearance" },
    { key: "borderRadius", label: "Border Radius", type: "slider", group: "Shape", min: 0, max: 32, step: 1, unit: "px" },
  ],

  brand: { borderRadius: "radius" },

  presets: [
    { id: "landscape", name: "Landscape", values: { aspect: "16/9", start: 50 } },
    { id: "square", name: "Square", values: { aspect: "1/1", width: 420, start: 35 } },
    { id: "portrait", name: "Portrait", values: { aspect: "3/4", width: 360, borderRadius: 24 } },
  ],
};
