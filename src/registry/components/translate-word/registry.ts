import { z } from "zod";

import { phraseList } from "../../phrases";
import { translationFields } from "../../shared/languages";
import { hexColor } from "../../shared/schema";
import type { ComponentDefinition } from "../../types";

import { TranslateWord, translateWordDefaults, type TranslateWordConfig } from "./component";

export const translateWord: ComponentDefinition<TranslateWordConfig> = {
  id: "translate-word",
  name: "Translate Word",
  description: "A sentence with one word that changes language: “Say hola to everyone.”",
  category: "text",
  tags: ["text", "translate", "language", "i18n", "multilingual", "rotate", "words", "heading", "animated", "creative"],
  version: "1.0.0",

  dependencies: [],
  styling: "tailwind",
  clientComponent: true,

  component: TranslateWord,
  defaults: translateWordDefaults,

  schema: z
    .object({
      prefix: z.string().max(60),
      words: phraseList(2, 12, 40),
      suffix: z.string().max(60),
      as: z.enum(["h1", "h2", "h3", "p"]),
      effect: z.enum(["slide", "blur", "flip"]),
      interval: z.number().int().min(1000).max(8000),
      languageLabel: z.enum(["native", "english", "none"]),
      showPauseButton: z.boolean(),
      align: z.enum(["left", "center"]),
      textColor: hexColor,
      accentColor: hexColor,
      fontSize: z.number().int().min(16).max(96),
    })
    .strict(),

  controls: [
    { key: "prefix", label: "Before", type: "text", group: "Content" },
    {
      key: "words",
      label: "Translations",
      type: "list",
      group: "Content",
      itemLabel: "Translation",
      min: 2,
      max: 12,
      fields: translationFields("Word"),
      newItem: { lang: "it", text: "ciao" },
      description: "The first is what screen readers hear in the sentence.",
    },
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
      key: "languageLabel",
      label: "Language Label",
      type: "select",
      group: "Content",
      options: [
        { label: "English name (Spanish)", value: "english" },
        { label: "Native name (Español)", value: "native" },
        { label: "Hidden", value: "none" },
      ],
    },
    {
      key: "effect",
      label: "Effect",
      type: "select",
      group: "Animation",
      options: [
        { label: "Slide up", value: "slide" },
        { label: "Blur", value: "blur" },
        { label: "Flip", value: "flip" },
      ],
    },
    {
      key: "interval",
      label: "Time per Language",
      type: "slider",
      group: "Animation",
      min: 1000,
      max: 8000,
      step: 100,
      unit: "ms",
    },
    {
      key: "showPauseButton",
      label: "Pause Button",
      type: "boolean",
      group: "Animation",
      description:
        "Recommended: WCAG 2.2.2 asks for a way to stop motion that lasts more than 5 seconds. If you hide it, pass the paused prop from your own control.",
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
    { key: "accentColor", label: "Word Color", type: "color", group: "Appearance" },
    { key: "fontSize", label: "Font Size", type: "slider", group: "Typography", min: 16, max: 96, step: 1, unit: "px" },
  ],

  brand: { textColor: "text", accentColor: "primary" },

  presets: [
    { id: "hello", name: "Hello", values: { prefix: "Say", words: translateWordDefaults.words, suffix: "to everyone.", effect: "slide" } },
    {
      id: "thanks",
      name: "Thanks",
      values: {
        prefix: "We just want to say",
        suffix: "",
        effect: "flip",
        accentColor: "#BE185D",
        words: [
          { lang: "en", text: "thank you" },
          { lang: "es", text: "gracias" },
          { lang: "fr", text: "merci" },
          { lang: "ja", text: "ありがとう" },
          { lang: "ar", text: "شكرًا" },
          { lang: "hi", text: "धन्यवाद" },
          { lang: "sw", text: "asante" },
          { lang: "yo", text: "ẹ ṣé" },
          { lang: "zh", text: "谢谢" },
          { lang: "it", text: "grazie" },
        ],
      },
    },
    {
      id: "love",
      name: "Made with love",
      values: {
        prefix: "Made with",
        suffix: "for the web.",
        effect: "blur",
        accentColor: "#B91C1C",
        words: [
          { lang: "en", text: "love" },
          { lang: "es", text: "amor" },
          { lang: "fr", text: "amour" },
          { lang: "de", text: "Liebe" },
          { lang: "ja", text: "愛" },
          { lang: "ar", text: "حب" },
          { lang: "hi", text: "प्यार" },
          { lang: "sw", text: "upendo" },
          { lang: "ko", text: "사랑" },
          { lang: "pt", text: "amor" },
        ],
      },
    },
  ],
};
