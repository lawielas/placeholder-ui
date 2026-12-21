import { z } from "zod";

import { phraseList } from "../../phrases";
import { translationFields } from "../../shared/languages";
import { hexColor } from "../../shared/schema";
import type { ComponentDefinition } from "../../types";

import { TranslateText, translateTextDefaults, type TranslateTextConfig } from "./component";

export const translateText: ComponentDefinition<TranslateTextConfig> = {
  id: "translate-text",
  name: "Translate Text",
  description: "A sentence that cycles through its translations with a blur, slide, cascade or typewriter effect.",
  category: "text",
  tags: ["text", "translate", "language", "i18n", "multilingual", "rotate", "typewriter", "heading", "animated", "creative"],
  version: "1.0.0",

  dependencies: [],
  styling: "tailwind",
  clientComponent: true,

  component: TranslateText,
  defaults: translateTextDefaults,

  schema: z
    .object({
      phrases: phraseList(2, 12),
      as: z.enum(["h1", "h2", "h3", "p"]),
      effect: z.enum(["blur", "slide", "cascade", "typewriter"]),
      interval: z.number().int().min(1200).max(8000),
      languageLabel: z.enum(["native", "english", "none"]),
      showPauseButton: z.boolean(),
      align: z.enum(["left", "center"]),
      textColor: hexColor,
      accentColor: hexColor,
      fontSize: z.number().int().min(16).max(96),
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
      max: 12,
      fields: translationFields("Text"),
      newItem: { lang: "it", text: "Progetta per ogni lingua" },
      description: "The first is what screen readers hear. Right-to-left languages like Arabic and Hebrew are handled for you.",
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
      key: "languageLabel",
      label: "Language Label",
      type: "select",
      group: "Content",
      options: [
        { label: "Native name (Español)", value: "native" },
        { label: "English name (Spanish)", value: "english" },
        { label: "Hidden", value: "none" },
      ],
    },
    {
      key: "effect",
      label: "Effect",
      type: "select",
      group: "Animation",
      options: [
        { label: "Blur", value: "blur" },
        { label: "Slide up", value: "slide" },
        { label: "Word cascade", value: "cascade" },
        { label: "Typewriter", value: "typewriter" },
      ],
    },
    {
      key: "interval",
      label: "Time per Language",
      type: "slider",
      group: "Animation",
      min: 1200,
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
    { key: "accentColor", label: "Accent Color", type: "color", group: "Appearance" },
    { key: "fontSize", label: "Font Size", type: "slider", group: "Typography", min: 16, max: 96, step: 1, unit: "px" },
  ],

  brand: { textColor: "text", accentColor: "primary" },

  presets: [
    { id: "every-language", name: "Every language", values: { phrases: translateTextDefaults.phrases, effect: "blur" } },
    {
      id: "hello-world",
      name: "Hello, world",
      values: {
        effect: "cascade",
        accentColor: "#0369A1",
        phrases:
          [
          { lang: "en", text: "Hello, world" },
          { lang: "es", text: "Hola, mundo" },
          { lang: "fr", text: "Bonjour le monde" },
          { lang: "de", text: "Hallo, Welt" },
          { lang: "pt", text: "Olá, mundo" },
          { lang: "ja", text: "こんにちは、世界" },
          { lang: "zh", text: "你好，世界" },
          { lang: "ar", text: "مرحبًا بالعالم" },
          { lang: "hi", text: "नमस्ते दुनिया" },
          { lang: "ko", text: "안녕하세요, 세계" },
          { lang: "ru", text: "Привет, мир" },
        ],
      },
    },
    {
      id: "thank-you",
      name: "Thank you",
      values: {
        effect: "typewriter",
        accentColor: "#BE185D",
        interval: 1800,
        phrases:
          [
          { lang: "en", text: "Thank you" },
          { lang: "es", text: "Gracias" },
          { lang: "fr", text: "Merci" },
          { lang: "ja", text: "ありがとう" },
          { lang: "ar", text: "شكرًا" },
          { lang: "hi", text: "धन्यवाद" },
          { lang: "sw", text: "Asante" },
          { lang: "ha", text: "Na gode" },
          { lang: "yo", text: "Ẹ ṣé" },
          { lang: "zh", text: "谢谢" },
          { lang: "ko", text: "감사합니다" },
          { lang: "it", text: "Grazie" },
        ],
      },
    },
    {
      id: "welcome",
      name: "Welcome",
      values: {
        effect: "slide",
        accentColor: "#047857",
        phrases:
          [
          { lang: "en", text: "Welcome" },
          { lang: "es", text: "Bienvenidos" },
          { lang: "fr", text: "Bienvenue" },
          { lang: "de", text: "Willkommen" },
          { lang: "ja", text: "ようこそ" },
          { lang: "zh", text: "欢迎" },
          { lang: "ar", text: "أهلًا وسهلًا" },
          { lang: "hi", text: "स्वागत है" },
          { lang: "sw", text: "Karibu" },
          { lang: "ha", text: "Barka da zuwa" },
          { lang: "yo", text: "Ẹ káàbọ̀" },
          { lang: "tr", text: "Hoş geldiniz" },
        ],
      },
    },
  ],
};
