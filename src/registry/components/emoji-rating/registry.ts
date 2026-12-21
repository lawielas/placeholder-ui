import { z } from "zod";

import { hexColor, listOf, requiredText } from "../../shared/schema";
import type { ComponentDefinition } from "../../types";

import { EmojiRating, emojiRatingDefaults, type EmojiRatingConfig } from "./component";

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
      faces: listOf(z.object({ emoji: requiredText(8, "Add an emoji."), label: requiredText(24, "Name this face.") }).strict(), 2, 7, "face"),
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
    {
      key: "faces",
      label: "Faces",
      type: "list",
      group: "Content",
      itemLabel: "Face",
      min: 2,
      max: 7,
      fields: [
        { key: "emoji", label: "Emoji", type: "text" },
        { key: "label", label: "Word", type: "text", description: "What screen readers hear." },
      ],
      newItem: { emoji: "🤩", label: "Amazing" },
      description: "Worst first.",
    },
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
    { id: "faces", name: "Faces", values: { faces: emojiRatingDefaults.faces } },
    { id: "three", name: "Three faces", values: { faces: [{ emoji: "👎", label: "Not helpful" }, { emoji: "🤷", label: "Okay" }, { emoji: "👍", label: "Helpful" }], question: "Was this page helpful?" } },
    { group: "Theme", id: "light", name: "Light", values: { backgroundColor: "#FFFFFF", textColor: "#1C1917", ringColor: "#6D28D9" } },
    { group: "Theme", id: "dark", name: "Dark", values: { backgroundColor: "#1C1917", textColor: "#FAFAF9", ringColor: "#C4B5FD" } },
  ],
};
