import { z } from "zod";

import type { ComponentDefinition } from "../../types";

import { HighlightText, highlightTextDefaults, type HighlightTextConfig } from "./component";

const hexColor = z.string().regex(/^#[0-9a-fA-F]{6}$/);

export const highlightText: ComponentDefinition<HighlightTextConfig> = {
  id: "highlight-text",
  name: "Highlight Text",
  description: "A marker stroke draws itself behind part of a sentence.",
  category: "text",
  tags: ["text", "highlight", "marker", "underline", "emphasis", "animated", "creative"],
  version: "1.0.0",

  dependencies: [],
  styling: "tailwind",
  clientComponent: true,

  component: HighlightText,
  defaults: highlightTextDefaults,

  schema: z
    .object({
      before: z.string().max(100),
      highlight: z.string().min(1).max(60),
      after: z.string().max(100),
      as: z.enum(["h1", "h2", "h3", "p"]),
      variant: z.enum(["marker", "underline"]),
      textColor: hexColor,
      highlightColor: hexColor,
      fontSize: z.number().int().min(14).max(80),
      duration: z.number().int().min(200).max(3000),
      delay: z.number().int().min(0).max(2000),
      startOnView: z.boolean(),
    })
    .strict(),

  controls: [
    { key: "before", label: "Before", type: "text", group: "Content" },
    { key: "highlight", label: "Highlighted", type: "text", group: "Content" },
    { key: "after", label: "After", type: "text", group: "Content" },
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
      key: "variant",
      label: "Style",
      type: "select",
      group: "Appearance",
      options: [
        { label: "Marker", value: "marker" },
        { label: "Underline", value: "underline" },
      ],
    },
    { key: "textColor", label: "Text Color", type: "color", group: "Appearance" },
    { key: "highlightColor", label: "Highlight Color", type: "color", group: "Appearance" },
    { key: "duration", label: "Draw Duration", type: "slider", group: "Animation", min: 200, max: 3000, step: 50, unit: "ms" },
    { key: "delay", label: "Delay", type: "slider", group: "Animation", min: 0, max: 2000, step: 50, unit: "ms" },
    { key: "startOnView", label: "Start When Visible", type: "boolean", group: "Animation" },
    { key: "fontSize", label: "Font Size", type: "slider", group: "Typography", min: 14, max: 80, step: 1, unit: "px" },
  ],

  contrastPairs: [
    { label: "Text on marker", foreground: "textColor", background: "highlightColor", when: { key: "variant", equals: "marker" } },
  ],

  brand: { textColor: "text" },

  presets: [
    { id: "yellow", name: "Yellow marker", values: { variant: "marker", highlightColor: "#FDE047" } },
    { id: "pink", name: "Pink marker", values: { variant: "marker", highlightColor: "#F9A8D4" } },
    { id: "underline", name: "Violet underline", values: { variant: "underline", highlightColor: "#8B5CF6" } },
  ],
};
