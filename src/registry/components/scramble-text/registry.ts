import { z } from "zod";

import type { ComponentDefinition } from "../../types";

import { ScrambleText, scrambleTextDefaults, type ScrambleTextConfig } from "./component";

const hexColor = z.string().regex(/^#[0-9a-fA-F]{6}$/);

export const scrambleText: ComponentDefinition<ScrambleTextConfig> = {
  id: "scramble-text",
  name: "Scramble Text",
  description: "Random characters decode into your text, like a cipher being cracked.",
  category: "text",
  tags: ["text", "scramble", "decode", "glitch", "hacker", "animated", "creative"],
  version: "1.0.0",

  dependencies: [],
  styling: "tailwind",
  clientComponent: true,

  component: ScrambleText,
  defaults: scrambleTextDefaults,

  schema: z
    .object({
      text: z.string().min(1).max(80),
      as: z.enum(["h1", "h2", "h3", "p"]),
      characters: z.enum(["letters", "symbols", "binary"]),
      font: z.enum(["mono", "sans"]),
      textColor: hexColor,
      scrambleColor: hexColor,
      fontSize: z.number().int().min(14).max(80),
      duration: z.number().int().min(300).max(5000),
      startOnView: z.boolean(),
      scrambleOnHover: z.boolean(),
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
      ],
    },
    {
      key: "characters",
      label: "Scramble With",
      type: "select",
      group: "Animation",
      options: [
        { label: "Symbols", value: "symbols" },
        { label: "Letters", value: "letters" },
        { label: "Binary", value: "binary" },
      ],
    },
    { key: "duration", label: "Duration", type: "slider", group: "Animation", min: 300, max: 5000, step: 100, unit: "ms" },
    { key: "startOnView", label: "Start When Visible", type: "boolean", group: "Animation" },
    { key: "scrambleOnHover", label: "Replay on Hover", type: "boolean", group: "Animation" },
    { key: "textColor", label: "Text Color", type: "color", group: "Appearance" },
    { key: "scrambleColor", label: "Scramble Color", type: "color", group: "Appearance" },
    {
      key: "font",
      label: "Font",
      type: "select",
      group: "Typography",
      description: "Monospace keeps the width steady while scrambling.",
      options: [
        { label: "Monospace", value: "mono" },
        { label: "Sans-serif", value: "sans" },
      ],
    },
    { key: "fontSize", label: "Font Size", type: "slider", group: "Typography", min: 14, max: 80, step: 1, unit: "px" },
  ],

  brand: { textColor: "text" },

  presets: [
    { id: "cipher", name: "Cipher", values: { characters: "symbols", scrambleColor: "#7C3AED", textColor: "#0C0A09" } },
    { id: "matrix", name: "Matrix", values: { characters: "binary", textColor: "#166534", scrambleColor: "#16A34A", duration: 2000 } },
    { id: "quick", name: "Quick", values: { characters: "letters", duration: 600 } },
  ],
};
