import { z } from "zod";

import type { ComponentDefinition } from "../../types";

import { SparkleText, sparkleTextDefaults, type SparkleTextConfig } from "./component";

const hexColor = z.string().regex(/^#[0-9a-fA-F]{6}$/);

export const sparkleText: ComponentDefinition<SparkleTextConfig> = {
  id: "sparkle-text",
  name: "Sparkle Text",
  description: "Text with little stars that twinkle in and out around it.",
  category: "text",
  tags: ["sparkle", "stars", "twinkle", "magic", "glitter", "heading", "animated", "creative"],
  version: "1.0.0",

  dependencies: [],
  styling: "tailwind",
  clientComponent: true,

  component: SparkleText,
  defaults: sparkleTextDefaults,

  schema: z
    .object({
      text: z.string().trim().min(1, "Write the text.").max(60),
      as: z.enum(["h1", "h2", "h3", "p", "span"]),
      textColor: hexColor,
      sparkleColor: hexColor,
      frequency: z.number().int().min(120).max(1500),
      sparkleSize: z.number().int().min(8).max(40),
      fontSize: z.number().int().min(16).max(96),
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
        { label: "span", value: "span" },
      ],
    },
    { key: "frequency", label: "New Sparkle Every", type: "slider", group: "Sparkles", min: 120, max: 1500, step: 10, unit: "ms", description: "Lower means more sparkles." },
    { key: "sparkleSize", label: "Sparkle Size", type: "slider", group: "Sparkles", min: 8, max: 40, step: 1, unit: "px" },
    { key: "sparkleColor", label: "Sparkle Color", type: "color", group: "Sparkles" },
    { key: "textColor", label: "Text Color", type: "color", group: "Appearance" },
    { key: "fontSize", label: "Font Size", type: "slider", group: "Typography", min: 16, max: 96, step: 1, unit: "px" },
  ],

  brand: { textColor: "text" },

  presets: [
    { id: "gold", name: "Gold", values: { sparkleColor: "#F59E0B" } },
    { id: "pink", name: "Pink", values: { sparkleColor: "#EC4899", textColor: "#831843", text: "Brand new" } },
    { id: "violet", name: "Violet", values: { sparkleColor: "#8B5CF6", frequency: 220, sparkleSize: 14 } },
    { id: "calm", name: "Calm", values: { frequency: 900, sparkleSize: 22 } },
  ],
};
