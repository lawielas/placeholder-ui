import { z } from "zod";

import type { ComponentDefinition } from "../../types";

import { TypingIndicator, typingIndicatorDefaults, type TypingIndicatorConfig } from "./component";

const hexColor = z.string().regex(/^#[0-9a-fA-F]{6}$/);

export const typingIndicator: ComponentDefinition<TypingIndicatorConfig> = {
  id: "typing-indicator",
  name: "Typing Indicator",
  description: "“Ada is typing…” with three dots bouncing in a chat bubble.",
  category: "feedback",
  tags: ["typing", "chat", "dots", "loading", "message", "bubble", "status", "animated"],
  version: "1.0.0",

  dependencies: [],
  styling: "tailwind",
  clientComponent: false,

  component: TypingIndicator,
  defaults: typingIndicatorDefaults,

  schema: z
    .object({
      name: z.string().max(30),
      showName: z.boolean(),
      variant: z.enum(["bubble", "plain"]),
      speed: z.number().int().min(500).max(2000),
      bubbleColor: hexColor,
      dotColor: hexColor,
      textColor: hexColor,
      size: z.number().int().min(4).max(14),
    })
    .strict(),

  controls: [
    { key: "name", label: "Who's Typing", type: "text", group: "Content", description: "Screen readers hear “Ada is typing”. Empty says “Typing”." },
    { key: "showName", label: "Show Text", type: "boolean", group: "Content" },
    {
      key: "variant",
      label: "Style",
      type: "select",
      group: "Appearance",
      options: [
        { label: "Chat bubble", value: "bubble" },
        { label: "Dots only", value: "plain" },
      ],
    },
    { key: "speed", label: "Bounce Time", type: "slider", group: "Animation", min: 500, max: 2000, step: 50, unit: "ms" },
    { key: "bubbleColor", label: "Bubble", type: "color", group: "Appearance", visibleWhen: { key: "variant", equals: "bubble" } },
    { key: "dotColor", label: "Dots", type: "color", group: "Appearance" },
    { key: "textColor", label: "Text Color", type: "color", group: "Appearance" },
    { key: "size", label: "Dot Size", type: "slider", group: "Layout & Spacing", min: 4, max: 14, step: 1, unit: "px" },
  ],

  contrastPairs: [{ label: "Dots on bubble", foreground: "dotColor", background: "bubbleColor", kind: "graphic", when: { key: "variant", equals: "bubble" } }],

  brand: { textColor: "muted" },

  presets: [
    { id: "neutral", name: "Neutral", values: { bubbleColor: "#F5F5F4", dotColor: "#78716C" } },
    { id: "imessage", name: "Blue", values: { bubbleColor: "#DBEAFE", dotColor: "#1D4ED8", textColor: "#1E40AF" } },
    { group: "Theme", id: "light", name: "Light", values: { bubbleColor: "#F5F5F4", dotColor: "#78716C", textColor: "#57534E" } },
    { group: "Theme", id: "dark", name: "Dark", values: { bubbleColor: "#292524", dotColor: "#D6D3D1", textColor: "#57534E" } },
    { id: "dots", name: "Dots only", values: { variant: "plain", showName: false, dotColor: "#6D28D9", size: 10 } },
  ],
};
