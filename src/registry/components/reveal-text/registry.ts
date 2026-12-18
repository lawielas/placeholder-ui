import { z } from "zod";

import type { ComponentDefinition } from "../../types";

import { RevealText, revealTextDefaults, type RevealTextConfig } from "./component";

const hexColor = z.string().regex(/^#[0-9a-fA-F]{6}$/);

export const revealText: ComponentDefinition<RevealTextConfig> = {
  id: "reveal-text",
  name: "Reveal Text",
  description: "Words or letters rise, blur or fade in one after another.",
  category: "text",
  tags: ["text", "reveal", "stagger", "scroll", "heading", "animated", "creative"],
  version: "1.0.0",

  dependencies: [],
  styling: "tailwind",
  clientComponent: true,

  component: RevealText,
  defaults: revealTextDefaults,

  schema: z
    .object({
      text: z.string().min(1).max(120),
      as: z.enum(["h1", "h2", "h3", "p"]),
      splitBy: z.enum(["words", "letters"]),
      effect: z.enum(["rise", "blur", "fade"]),
      textColor: hexColor,
      fontSize: z.number().int().min(16).max(96),
      stagger: z.number().int().min(10).max(250),
      duration: z.number().int().min(200).max(2000),
      startOnView: z.boolean(),
    })
    .strict(),

  controls: [
    { key: "text", label: "Text", type: "text", group: "Content", multiline: true },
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
        { label: "Rise", value: "rise" },
        { label: "Blur in", value: "blur" },
        { label: "Fade", value: "fade" },
      ],
    },
    {
      key: "splitBy",
      label: "Reveal By",
      type: "select",
      group: "Animation",
      options: [
        { label: "Word", value: "words" },
        { label: "Letter", value: "letters" },
      ],
    },
    { key: "stagger", label: "Stagger", type: "slider", group: "Animation", min: 10, max: 250, step: 5, unit: "ms", description: "Delay between each piece." },
    { key: "duration", label: "Duration", type: "slider", group: "Animation", min: 200, max: 2000, step: 50, unit: "ms" },
    { key: "startOnView", label: "Start When Visible", type: "boolean", group: "Animation" },
    { key: "textColor", label: "Text Color", type: "color", group: "Appearance" },
    { key: "fontSize", label: "Font Size", type: "slider", group: "Typography", min: 16, max: 96, step: 1, unit: "px" },
  ],

  brand: { textColor: "text" },

  presets: [
    { id: "rise", name: "Rise", values: { effect: "rise", splitBy: "words", stagger: 70 } },
    { id: "blur", name: "Dreamy blur", values: { effect: "blur", splitBy: "words", stagger: 120, duration: 1000 } },
    { id: "letters", name: "Letter by letter", values: { effect: "rise", splitBy: "letters", stagger: 25, duration: 500 } },
  ],
};
