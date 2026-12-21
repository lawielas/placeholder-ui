import { z } from "zod";

import { href, listOf, requiredText } from "../../shared/schema";
import { blockBrand, blockColorControls, blockColorSchema, headingLevel, themePresets } from "../../shared/blocks";
import type { ComponentDefinition } from "../../types";

import { FaqSection, faqSectionDefaults, type FaqSectionConfig } from "./component";

export const faqSection: ComponentDefinition<FaqSectionConfig> = {
  id: "faq-section",
  name: "FAQ Section",
  description: "Questions that open to their answers, on native details elements, with a contact link.",
  category: "blocks",
  tags: ["faq", "questions", "answers", "help", "support", "accordion", "details", "section", "block"],
  version: "1.0.0",
  layout: "block",

  dependencies: [],
  styling: "tailwind",
  clientComponent: false,

  component: FaqSection,
  defaults: faqSectionDefaults,

  schema: z
    .object({
      title: z.string().trim().min(1, "Give the section a title.").max(80),
      subtitle: z.string().max(200),
      items: listOf(z.object({ question: requiredText(140, "Write the question."), answer: requiredText(600, "Write the answer.") }).strict(), 1, 12, "question"),
      openFirst: z.boolean(),
      layout: z.enum(["split", "stacked"]),
      contactText: z.string().max(60),
      contactLabel: z.string().max(40),
      contactHref: href,
      headingLevel,
      ...blockColorSchema,
      borderRadius: z.number().int().min(0).max(24),
    })
    .strict(),

  controls: [
    { key: "title", label: "Title", type: "text", group: "Content" },
    { key: "subtitle", label: "Subtitle", type: "text", group: "Content" },
    {
      key: "items",
      label: "Questions",
      type: "list",
      group: "Questions",
      itemLabel: "Question",
      min: 1,
      max: 12,
      fields: [
        { key: "question", label: "Question", type: "text" },
        { key: "answer", label: "Answer", type: "textarea" },
      ],
      newItem: { question: "Can I cancel anytime?", answer: "Yes. Cancel from your account settings and you won't be charged again." },
    },
    { key: "openFirst", label: "Open the First", type: "boolean", group: "Questions" },
    { key: "contactText", label: "Contact Text", type: "text", group: "Contact" },
    { key: "contactLabel", label: "Contact Link", type: "text", group: "Contact", description: "Leave empty to hide the contact line." },
    { key: "contactHref", label: "Contact URL", type: "text", group: "Contact" },
    {
      key: "layout",
      label: "Layout",
      type: "select",
      group: "Layout",
      options: [
        { label: "Split, title beside", value: "split" },
        { label: "Stacked, centered", value: "stacked" },
      ],
    },
    {
      key: "headingLevel",
      label: "Heading Level",
      type: "select",
      group: "Layout",
      options: [
        { label: "h2", value: "h2" },
        { label: "h1", value: "h1" },
      ],
    },
    ...blockColorControls,
    { key: "borderRadius", label: "Corner Radius", type: "slider", group: "Shape", min: 0, max: 24, step: 1, unit: "px" },
  ],

  contrastPairs: [
    { label: "Questions", foreground: "textColor", background: "backgroundColor" },
    { label: "Answers", foreground: "mutedColor", background: "backgroundColor" },
    { label: "Contact link", foreground: "accentColor", background: "backgroundColor" },
  ],

  brand: { ...blockBrand, borderRadius: "radius" },

  explainer: {
    summary: "Questions open with the browser's own details element: keyboard and screen-reader support with no JavaScript.",
    steps: [
      {
        title: "Native disclosure",
        body: "Each question is a <summary> inside <details>. Enter and Space open it, and screen readers say whether it's expanded. The question stays plain text: headings inside a summary lose their meaning.",
        diagram: "native-details",
      },
      {
        title: "Lays out by its own width",
        body: "Container queries, not screen size, decide whether the title sits beside the questions or above them, so it fits a sidebar or a full-width page the same way.",
        diagram: "container-query",
      },
      {
        title: "Safe contact link",
        body: "The contact link accepts paths, anchors, web and mail links. Anything else, like javascript:, is rejected in the studio and turned into “#” when rendering.",
        diagram: "safe-links",
      },
      {
        title: "One file, shared parts",
        body: "The heading, icons and logo are shared with our other blocks in the repo, then inlined when you copy, so the file still needs only React and you can edit any part of it.",
        diagram: "standalone-file",
      },
    ],
  },

  presets: [
    { id: "split", name: "Split", values: { layout: "split" } },
    { id: "stacked", name: "Stacked", values: { layout: "stacked" } },
    ...themePresets(),
  ],
};
