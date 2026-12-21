import { z } from "zod";

import { phraseList } from "../../phrases";
import { translationFields } from "../../shared/languages";
import { hexColor } from "../../shared/schema";
import type { ComponentDefinition } from "../../types";

import { TranslateToggle, translateToggleDefaults, type TranslateToggleConfig } from "./component";

export const translateToggle: ComponentDefinition<TranslateToggleConfig> = {
  id: "translate-toggle",
  name: "Translate Toggle",
  description: "A sentence with language buttons. Pick one and the sentence animates into that translation.",
  category: "text",
  tags: ["text", "translate", "language", "i18n", "multilingual", "switcher", "toggle", "buttons", "animated", "creative"],
  version: "1.0.0",

  dependencies: [],
  styling: "tailwind",
  clientComponent: true,

  component: TranslateToggle,
  defaults: translateToggleDefaults,

  schema: z
    .object({
      phrases: phraseList(2, 8, 160),
      as: z.enum(["h1", "h2", "h3", "p"]),
      groupLabel: z.string().trim().min(1, "Screen readers need a name for the buttons.").max(60),
      buttonLabel: z.enum(["native", "english", "code"]),
      effect: z.enum(["blur", "slide", "cascade"]),
      align: z.enum(["left", "center"]),
      textColor: hexColor,
      accentColor: hexColor,
      buttonTextColor: hexColor,
      fontSize: z.number().int().min(16).max(80),
    })
    .strict(),

  controls: [
    {
      key: "phrases",
      label: "Translations",
      type: "list",
      group: "Content",
      itemLabel: "Translation",
      min: 2,
      max: 8,
      fields: translationFields("Text"),
      newItem: { lang: "it", text: "Ciao" },
      description: "Each becomes a button; the first is shown first.",
    },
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
      key: "buttonLabel",
      label: "Button Labels",
      type: "select",
      group: "Content",
      options: [
        { label: "Native name (Español)", value: "native" },
        { label: "English name (Spanish)", value: "english" },
        { label: "Code (ES)", value: "code" },
      ],
    },
    {
      key: "groupLabel",
      label: "Buttons Label",
      type: "text",
      group: "Content",
      description: "Read by screen readers for the group of language buttons. Write it in your page's language.",
    },
    {
      key: "effect",
      label: "Effect",
      type: "select",
      group: "Animation",
      options: [
        { label: "Word cascade", value: "cascade" },
        { label: "Blur", value: "blur" },
        { label: "Slide up", value: "slide" },
      ],
    },
    {
      key: "align",
      label: "Alignment",
      type: "select",
      group: "Appearance",
      options: [
        { label: "Center", value: "center" },
        { label: "Left", value: "left" },
      ],
    },
    { key: "textColor", label: "Text Color", type: "color", group: "Appearance" },
    { key: "accentColor", label: "Selected Button", type: "color", group: "Appearance" },
    { key: "buttonTextColor", label: "Selected Button Text", type: "color", group: "Appearance" },
    { key: "fontSize", label: "Font Size", type: "slider", group: "Typography", min: 16, max: 80, step: 1, unit: "px" },
  ],

  contrastPairs: [{ label: "Selected button", foreground: "buttonTextColor", background: "accentColor", kind: "text" }],

  brand: { textColor: "text", accentColor: "primary", buttonTextColor: "onPrimary" },

  presets: [
    { id: "violet", name: "Violet", values: { accentColor: "#6D28D9", buttonTextColor: "#FFFFFF", effect: "cascade" } },
    { id: "ink", name: "Ink", values: { accentColor: "#0C0A09", buttonTextColor: "#FFFFFF", effect: "blur" } },
    { id: "ocean", name: "Ocean", values: { accentColor: "#0369A1", buttonTextColor: "#FFFFFF", effect: "slide" } },
    { id: "sunrise", name: "Sunrise", values: { accentColor: "#FBBF24", buttonTextColor: "#0C0A09", effect: "cascade" } },
  ],
};
