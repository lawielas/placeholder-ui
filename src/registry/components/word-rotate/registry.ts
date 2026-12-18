import { z } from "zod";

import type { ComponentDefinition } from "../../types";

import { WordRotate, wordRotateDefaults, type WordRotateConfig } from "./component";

const hexColor = z.string().regex(/^#[0-9a-fA-F]{6}$/);

export const wordRotate: ComponentDefinition<WordRotateConfig> = {
  id: "word-rotate",
  name: "Word Rotate",
  description: "A headline whose key word slides, fades or flips between options.",
  category: "text",
  tags: ["text", "rotate", "words", "carousel", "heading", "animated", "creative"],
  version: "1.0.0",

  dependencies: [],
  styling: "tailwind",
  clientComponent: true,

  component: WordRotate,
  defaults: wordRotateDefaults,

  schema: z
    .object({
      prefix: z.string().max(40),
      words: z
        .string()
        .max(160)
        .refine((value) => {
          const count = value.split(",").filter((item) => item.trim()).length;
          return count >= 2 && count <= 8;
        }, "List 2 to 8 words, separated by commas."),
      suffix: z.string().max(40),
      as: z.enum(["h1", "h2", "h3", "p"]),
      effect: z.enum(["slide", "fade", "flip"]),
      interval: z.number().int().min(800).max(6000),
      textColor: hexColor,
      accentColor: hexColor,
      fontSize: z.number().int().min(16).max(96),
    })
    .strict(),

  controls: [
    { key: "prefix", label: "Before", type: "text", group: "Content" },
    { key: "words", label: "Rotating Words", type: "text", group: "Content", description: "Comma-separated, 2 to 8." },
    { key: "suffix", label: "After", type: "text", group: "Content" },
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
      ],
    },
    {
      key: "effect",
      label: "Effect",
      type: "select",
      group: "Animation",
      options: [
        { label: "Slide up", value: "slide" },
        { label: "Blur fade", value: "fade" },
        { label: "Flip", value: "flip" },
      ],
    },
    { key: "interval", label: "Interval", type: "slider", group: "Animation", min: 800, max: 6000, step: 100, unit: "ms" },
    { key: "textColor", label: "Text Color", type: "color", group: "Appearance" },
    { key: "accentColor", label: "Word Color", type: "color", group: "Appearance" },
    { key: "fontSize", label: "Font Size", type: "slider", group: "Typography", min: 16, max: 96, step: 1, unit: "px" },
  ],

  brand: { textColor: "text", accentColor: "primary" },

  presets: [
    { id: "slide", name: "Slide", values: { effect: "slide", accentColor: "#7C3AED" } },
    { id: "flip", name: "Flip", values: { effect: "flip", accentColor: "#0369A1", interval: 1800 } },
    { id: "blur", name: "Blur", values: { effect: "fade", accentColor: "#BE185D", interval: 2600 } },
  ],
};
