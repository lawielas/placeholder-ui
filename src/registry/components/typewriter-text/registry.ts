import { z } from "zod";

import type { ComponentDefinition } from "../../types";

import {
  TypewriterText,
  typewriterTextDefaults,
  type TypewriterTextConfig,
} from "./component";

const hexColor = z.string().regex(/^#[0-9a-fA-F]{6}$/);

export const typewriterText: ComponentDefinition<TypewriterTextConfig> = {
  id: "typewriter-text",
  name: "Typewriter Text",
  description: "A headline that types, deletes and cycles through phrases.",
  category: "text",
  tags: ["text", "typewriter", "typing", "heading", "animated", "creative"],
  version: "1.0.0",

  dependencies: [],
  styling: "tailwind",
  clientComponent: true,

  component: TypewriterText,
  defaults: typewriterTextDefaults,

  schema: z
    .object({
      prefix: z.string().max(40),
      phrases: z
        .string()
        .max(160)
        .refine((value) => {
          const count = value.split(",").filter((item) => item.trim()).length;
          return count >= 1 && count <= 6;
        }, "List 1 to 6 phrases, separated by commas."),
      as: z.enum(["h1", "h2", "p"]),
      textColor: hexColor,
      accentColor: hexColor,
      fontSize: z.number().int().min(16).max(80),
      typingSpeed: z.number().int().min(20).max(250),
      deletingSpeed: z.number().int().min(15).max(200),
      pause: z.number().int().min(300).max(5000),
      loop: z.boolean(),
      cursor: z.boolean(),
    })
    .strict(),

  controls: [
    { key: "prefix", label: "Fixed Text", type: "text", group: "Content" },
    { key: "phrases", label: "Phrases", type: "text", group: "Content", description: "Comma-separated, typed in turn." },
    {
      key: "as",
      label: "HTML Element",
      type: "select",
      group: "Content",
      options: [
        { label: "h1", value: "h1" },
        { label: "h2", value: "h2" },
        { label: "p", value: "p" },
      ],
    },
    { key: "textColor", label: "Text Color", type: "color", group: "Appearance" },
    { key: "accentColor", label: "Typed Text Color", type: "color", group: "Appearance" },
    { key: "cursor", label: "Blinking Cursor", type: "boolean", group: "Appearance" },
    { key: "fontSize", label: "Font Size", type: "slider", group: "Typography", min: 16, max: 80, step: 1, unit: "px" },
    { key: "typingSpeed", label: "Typing Speed", type: "slider", group: "Animation", min: 20, max: 250, step: 5, unit: "ms", description: "Delay per character. Lower is faster." },
    { key: "deletingSpeed", label: "Deleting Speed", type: "slider", group: "Animation", min: 15, max: 200, step: 5, unit: "ms" },
    { key: "pause", label: "Pause", type: "slider", group: "Animation", min: 300, max: 5000, step: 100, unit: "ms" },
    { key: "loop", label: "Loop", type: "boolean", group: "Animation" },
  ],

  brand: { textColor: "text", accentColor: "primary" },

  presets: [
    { id: "violet", name: "Violet", values: { textColor: "#0C0A09", accentColor: "#6D28D9" } },
    { id: "terminal", name: "Terminal", values: { textColor: "#166534", accentColor: "#15803D", prefix: "$", phrases: "pnpm install, pnpm dev, pnpm ship", typingSpeed: 50 } },
    { id: "slow", name: "Slow & calm", values: { typingSpeed: 140, deletingSpeed: 70, pause: 2800 } },
  ],
};
