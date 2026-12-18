import { z } from "zod";

import type { ComponentDefinition } from "../../types";

import { EmojiRating, emojiRatingDefaults, type EmojiRatingConfig } from "./component";

const hexColor = z.string().regex(/^#[0-9a-fA-F]{6}$/);

export const emojiRating: ComponentDefinition<EmojiRatingConfig> = {
  id: "emoji-rating",
  name: "Emoji Rating",
  description: "“How was your experience?” with faces that pop when you choose one.",
  category: "forms",
  tags: ["rating", "emoji", "feedback", "survey", "nps", "reaction", "radio", "form"],
  version: "1.0.0",

  dependencies: [],
  styling: "tailwind",
  clientComponent: true,

  component: EmojiRating,
  defaults: emojiRatingDefaults,

  schema: z
    .object({
      question: z.string().trim().min(1, "Ask a question; it names the group.").max(80),
      labels: z
        .string()
        .max(200)
        .refine((value) => {
          const count = value.split(",").filter((label) => label.trim()).length;
          return count >= 2 && count <= 7;
        }, "Write 2 to 7 words, separated by commas (one per face)."),
      emojis: z
        .string()
        .max(80)
        .refine((value) => {
          const count = value.trim().split(/\s+/).filter(Boolean).length;
          return count >= 2 && count <= 7;
        }, "Write 2 to 7 emojis, separated by spaces."),
      thanks: z.string().max(80),
      showLabel: z.boolean(),
      size: z.number().int().min(28).max(64),
      textColor: hexColor,
      ringColor: hexColor,
      backgroundColor: hexColor,
    })
    .strict(),

  controls: [
    { key: "question", label: "Question", type: "text", group: "Content" },
    { key: "labels", label: "Words", type: "text", group: "Content", description: "Comma-separated, one per face. These are what screen readers say." },
    { key: "emojis", label: "Faces", type: "text", group: "Content", description: "Separated by spaces, in the same order as the words." },
    { key: "thanks", label: "Thank-You Text", type: "text", group: "Content" },
    { key: "showLabel", label: "Repeat the Choice", type: "boolean", group: "Content", description: "Shows “Great.” before the thank-you." },
    { key: "backgroundColor", label: "Background", type: "color", group: "Appearance" },
    { key: "textColor", label: "Text Color", type: "color", group: "Appearance" },
    { key: "ringColor", label: "Selection Ring", type: "color", group: "Appearance" },
    { key: "size", label: "Face Size", type: "slider", group: "Layout & Spacing", min: 28, max: 64, step: 1, unit: "px" },
  ],

  contrastPairs: [
    { label: "Text", foreground: "textColor", background: "backgroundColor" },
    { label: "Selection ring", foreground: "ringColor", background: "backgroundColor", kind: "graphic" },
  ],

  brand: { textColor: "text", ringColor: "primary", backgroundColor: "surface" },

  presets: [
    { id: "faces", name: "Faces", values: { labels: emojiRatingDefaults.labels, emojis: emojiRatingDefaults.emojis } },
    { id: "three", name: "Three faces", values: { labels: "Not helpful, Okay, Helpful", emojis: "👎 🤷 👍", question: "Was this page helpful?" } },
    { group: "Theme", id: "light", name: "Light", values: { backgroundColor: "#FFFFFF", textColor: "#1C1917", ringColor: "#6D28D9" } },
    { group: "Theme", id: "dark", name: "Dark", values: { backgroundColor: "#1C1917", textColor: "#FAFAF9", ringColor: "#C4B5FD" } },
  ],
};
