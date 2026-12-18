import { z } from "zod";

import { phraseList } from "../../phrases";
import type { ComponentDefinition } from "../../types";

import { TranslateText, translateTextDefaults, type TranslateTextConfig } from "./component";

const hexColor = z.string().regex(/^#[0-9a-fA-F]{6}$/);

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
      type: "text",
      multiline: true,
      group: "Content",
      description:
        "One per line as \"language: text\" (2 to 12). The first line is what screen readers hear. Right-to-left languages like Arabic and Hebrew are detected from the code.",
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
          "en: Hello, world\nes: Hola, mundo\nfr: Bonjour le monde\nde: Hallo, Welt\npt: Olá, mundo\nja: こんにちは、世界\nzh: 你好，世界\nar: مرحبًا بالعالم\nhi: नमस्ते दुनिया\nko: 안녕하세요, 세계\nru: Привет, мир",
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
          "en: Thank you\nes: Gracias\nfr: Merci\nja: ありがとう\nar: شكرًا\nhi: धन्यवाद\nsw: Asante\nha: Na gode\nyo: Ẹ ṣé\nzh: 谢谢\nko: 감사합니다\nit: Grazie",
      },
    },
    {
      id: "welcome",
      name: "Welcome",
      values: {
        effect: "slide",
        accentColor: "#047857",
        phrases:
          "en: Welcome\nes: Bienvenidos\nfr: Bienvenue\nde: Willkommen\nja: ようこそ\nzh: 欢迎\nar: أهلًا وسهلًا\nhi: स्वागत है\nsw: Karibu\nha: Barka da zuwa\nyo: Ẹ káàbọ̀\ntr: Hoş geldiniz",
      },
    },
  ],
};
