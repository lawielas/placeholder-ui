import { z } from "zod";

import type { ComponentDefinition } from "../../types";

import { Tooltip, tooltipDefaults, type TooltipConfig } from "./component";

const hexColor = z.string().regex(/^#[0-9a-fA-F]{6}$/);

export const tooltip: ComponentDefinition<TooltipConfig> = {
  id: "tooltip",
  name: "Tooltip",
  description: "A tooltip that springs into place on hover and keyboard focus.",
  category: "feedback",
  tags: ["tooltip", "hint", "popover", "hover", "focus", "help", "animated"],
  version: "1.0.0",

  dependencies: [],
  styling: "tailwind",
  clientComponent: true,

  component: Tooltip,
  defaults: tooltipDefaults,

  schema: z
    .object({
      triggerLabel: z.string().trim().min(1, "The button needs a label.").max(40),
      content: z.string().trim().min(1, "Write the tooltip text.").max(200),
      placement: z.enum(["top", "bottom", "left", "right"]),
      delay: z.number().int().min(0).max(1000),
      animation: z.enum(["spring", "fade"]),
      showArrow: z.boolean(),
      maxWidth: z.number().int().min(120).max(360),
      backgroundColor: hexColor,
      textColor: hexColor,
      borderRadius: z.number().int().min(0).max(20),
      fontSize: z.number().int().min(12).max(18),
    })
    .strict(),

  controls: [
    { key: "triggerLabel", label: "Button Text", type: "text", group: "Content" },
    { key: "content", label: "Tooltip Text", type: "text", multiline: true, group: "Content", description: "Keep it short; tooltips can't hold links or buttons." },
    {
      key: "placement",
      label: "Placement",
      type: "select",
      group: "Behavior",
      options: [
        { label: "Top", value: "top" },
        { label: "Bottom", value: "bottom" },
        { label: "Left", value: "left" },
        { label: "Right", value: "right" },
      ],
    },
    { key: "delay", label: "Hover Delay", type: "slider", group: "Behavior", min: 0, max: 1000, step: 50, unit: "ms", description: "Keyboard focus shows it right away." },
    {
      key: "animation",
      label: "Animation",
      type: "select",
      group: "Behavior",
      options: [
        { label: "Spring", value: "spring" },
        { label: "Fade", value: "fade" },
      ],
    },
    { key: "showArrow", label: "Arrow", type: "boolean", group: "Appearance" },
    { key: "backgroundColor", label: "Background", type: "color", group: "Appearance" },
    { key: "textColor", label: "Text Color", type: "color", group: "Appearance" },
    { key: "maxWidth", label: "Max Width", type: "slider", group: "Layout & Spacing", min: 120, max: 360, step: 10, unit: "px" },
    { key: "borderRadius", label: "Border Radius", type: "slider", group: "Shape", min: 0, max: 20, step: 1, unit: "px" },
    { key: "fontSize", label: "Font Size", type: "slider", group: "Typography", min: 12, max: 18, step: 1, unit: "px" },
  ],

  contrastPairs: [{ label: "Tooltip text", foreground: "textColor", background: "backgroundColor" }],

  brand: { borderRadius: "radius" },

  presets: [
    { group: "Theme", id: "dark", name: "Dark", values: { backgroundColor: "#1C1917", textColor: "#FAFAF9" } },
    { id: "violet", name: "Violet", values: { backgroundColor: "#5B21B6", textColor: "#FFFFFF", borderRadius: 14 } },
    { group: "Theme", id: "light", name: "Light", values: { backgroundColor: "#FFFFFF", textColor: "#1C1917" } },
    { id: "below", name: "Below", values: { placement: "bottom", showArrow: true } },
  ],
};
