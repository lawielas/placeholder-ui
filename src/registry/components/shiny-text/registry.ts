import { z } from "zod";

import type { ComponentDefinition } from "../../types";

import { ShinyText, shinyTextDefaults, type ShinyTextConfig } from "./component";

const hexColor = z.string().regex(/^#[0-9a-fA-F]{6}$/);

export const shinyText: ComponentDefinition<ShinyTextConfig> = {
  id: "shiny-text",
  name: "Shiny Text",
  description: "A band of light sweeps across the letters, again and again.",
  category: "text",
  tags: ["text", "shine", "sheen", "shimmer", "heading", "animated", "creative"],
  version: "1.0.0",

  dependencies: [],
  styling: "tailwind",
  clientComponent: true,

  component: ShinyText,
  defaults: shinyTextDefaults,

  schema: z
    .object({
      text: z.string().min(1).max(80),
      as: z.enum(["h1", "h2", "h3", "p", "span"]),
      textColor: hexColor,
      shineColor: hexColor,
      shineWidth: z.number().int().min(4).max(40),
      speed: z.number().int().min(800).max(8000),
      fontSize: z.number().int().min(14).max(96),
      fontWeight: z.enum(["500", "600", "700", "800"]),
      animate: z.boolean(),
    })
    .strict(),

  controls: [
    { key: "text", label: "Text", type: "text", group: "Content" },
    {
      key: "as",
      label: "HTML Element",
      type: "select",
      group: "Content",
      options: [
        { label: "h1", value: "h1" },
        { label: "h2", value: "h2" },
        { label: "h3", value: "h3" },
        { label: "p", value: "p" },
        { label: "span (inline)", value: "span" },
      ],
    },
    { key: "textColor", label: "Text Color", type: "color", group: "Appearance" },
    { key: "shineColor", label: "Shine Color", type: "color", group: "Appearance" },
    { key: "shineWidth", label: "Shine Width", type: "slider", group: "Appearance", min: 4, max: 40, step: 1, unit: "%" },
    { key: "animate", label: "Animate", type: "boolean", group: "Animation" },
    { key: "speed", label: "Sweep Duration", type: "slider", group: "Animation", min: 800, max: 8000, step: 100, unit: "ms", visibleWhen: { key: "animate", equals: true } },
    { key: "fontSize", label: "Font Size", type: "slider", group: "Typography", min: 14, max: 96, step: 1, unit: "px" },
    {
      key: "fontWeight",
      label: "Font Weight",
      type: "select",
      group: "Typography",
      options: [
        { label: "Medium", value: "500" },
        { label: "Semibold", value: "600" },
        { label: "Bold", value: "700" },
        { label: "Extra bold", value: "800" },
      ],
    },
  ],

  presets: [
    { id: "lavender", name: "Lavender", values: { textColor: "#44403C", shineColor: "#C4B5FD" } },
    { id: "silver", name: "Silver", values: { textColor: "#52525B", shineColor: "#F4F4F5", shineWidth: 16 } },
    { id: "gold", name: "Gold", values: { textColor: "#92400E", shineColor: "#FDE68A", shineWidth: 10 } },
  ],
};
