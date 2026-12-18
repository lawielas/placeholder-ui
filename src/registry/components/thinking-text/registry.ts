import { z } from "zod";

import type { ComponentDefinition } from "../../types";

import { ThinkingText, thinkingTextDefaults, type ThinkingTextConfig } from "./component";

const hexColor = z.string().regex(/^#[0-9a-fA-F]{6}$/);

export const thinkingText: ComponentDefinition<ThinkingTextConfig> = {
  id: "thinking-text",
  name: "Thinking Text",
  description: "A status line with a pulse of color traveling through it, letter by letter, while something is working.",
  category: "text",
  tags: ["thinking", "loading", "status", "ai", "working", "pulse", "wave", "shimmer", "text", "animated"],
  version: "1.0.0",

  dependencies: [],
  styling: "tailwind",
  clientComponent: true,

  component: ThinkingText,
  defaults: thinkingTextDefaults,

  schema: z
    .object({
      text: z.string().trim().min(1, "Write the status text.").max(120),
      as: z.enum(["p", "span", "h2", "h3"]),
      baseColor: hexColor,
      pulseColor: hexColor,
      width: z.number().int().min(2).max(16),
      speed: z.number().int().min(15).max(150),
      pause: z.number().int().min(0).max(3000),
      lift: z.boolean(),
      glow: z.boolean(),
      animate: z.boolean(),
      fontSize: z.number().int().min(12).max(48),
    })
    .strict(),

  controls: [
    { key: "text", label: "Text", type: "text", group: "Content", description: "Read once by screen readers (a polite status), and again if it changes." },
    {
      key: "as",
      label: "HTML Element",
      type: "select",
      group: "Content",
      options: [
        { label: "p", value: "p" },
        { label: "span", value: "span" },
        { label: "h2", value: "h2" },
        { label: "h3", value: "h3" },
      ],
    },
    { key: "animate", label: "Animate", type: "boolean", group: "Pulse" },
    { key: "width", label: "Pulse Width", type: "slider", group: "Pulse", min: 2, max: 16, step: 1, unit: " letters" },
    { key: "speed", label: "Time per Letter", type: "slider", group: "Pulse", min: 15, max: 150, step: 5, unit: "ms", description: "Lower is faster." },
    { key: "pause", label: "Pause Between", type: "slider", group: "Pulse", min: 0, max: 3000, step: 100, unit: "ms" },
    { key: "lift", label: "Lift Letters", type: "boolean", group: "Pulse" },
    { key: "glow", label: "Glow", type: "boolean", group: "Pulse" },
    { key: "baseColor", label: "Text Color", type: "color", group: "Appearance" },
    { key: "pulseColor", label: "Pulse Color", type: "color", group: "Appearance" },
    { key: "fontSize", label: "Font Size", type: "slider", group: "Typography", min: 12, max: 48, step: 1, unit: "px" },
  ],

  brand: { baseColor: "muted", pulseColor: "primary" },

  presets: [
    { id: "violet", name: "Violet", values: { pulseColor: "#7C3AED", baseColor: "#57534E" } },
    { id: "ocean", name: "Ocean", values: { pulseColor: "#0284C7", width: 8, speed: 35 } },
    { id: "ember", name: "Ember", values: { pulseColor: "#EA580C", glow: true, lift: false, pause: 300 } },
    { id: "searching", name: "Searching", values: { text: "Searching 1,284 documents…", pulseColor: "#059669", speed: 30 } },
  ],
};
