import { z } from "zod";

import {
  blockBrand,
  blockColorControls,
  blockColorSchema,
  blockContrastPairs,
  headingLevel,
  radiusControl,
  themePresets,
  titleLevelControl,
} from "../../shared/blocks";
import { ICONS } from "../../shared/icons";
import { hexColor, href, iconPath, listOf, requiredText } from "../../shared/schema";
import type { ComponentDefinition } from "../../types";

import { ContactForm, contactFormDefaults, type ContactFormConfig } from "./component";

export const contactForm: ComponentDefinition<ContactFormConfig> = {
  id: "contact-form",
  name: "Contact Form",
  description: "A contact form beside your other contact details, with errors next to each field and a safe retry.",
  category: "blocks",
  tags: ["contact", "form", "message", "support", "email", "section", "block", "landing page"],
  layout: "block",
  schema: z
    .object({
      details: listOf(
        z.object({ icon: iconPath, label: requiredText(30), value: requiredText(80), href: z.union([z.literal(""), href]) }).strict(),
        0,
        5,
        "contact detail",
      ),
      topics: listOf(requiredText(50, "Name this topic."), 0, 8, "topic"),
      headingLevel,
      ...blockColorSchema,
      borderRadius: z.number().int().min(0).max(28),
      title: requiredText(80),
      subtitle: z.string().max(200),
      buttonLabel: requiredText(30),
      successTitle: requiredText(60),
      successText: z.string().max(160),
      accentTextColor: hexColor,
      errorColor: hexColor,
    })
    .strict(),
  controls: [
    { key: "title", label: "Title", group: "Content", type: "text" },
    { key: "subtitle", label: "Subtitle", group: "Content", type: "text", multiline: true },
    {
      key: "details",
      label: "Contact Details",
      type: "list",
      group: "Content",
      itemLabel: "Detail",
      min: 0,
      max: 5,
      fields: [
        { key: "icon", label: "Icon", type: "icon" },
        { key: "label", label: "Label", type: "text" },
        { key: "value", label: "Text", type: "text" },
        { key: "href", label: "Link", type: "text", description: "Optional, like mailto:… or https://…" },
      ],
      newItem: { icon: ICONS.mapPin, label: "Office", value: "12 Harbor Street, Bergen", href: "" },
    },
    {
      key: "topics",
      label: "Topics",
      type: "list",
      group: "Form",
      itemLabel: "Topic",
      min: 0,
      max: 8,
      newItem: "Something else",
      description: "Remove them all to hide the question.",
    },
    { key: "buttonLabel", label: "Button", group: "Form", type: "text" },
    { key: "successTitle", label: "Sent Title", group: "Form", type: "text" },
    { key: "successText", label: "Sent Text", group: "Form", type: "text" },
    titleLevelControl,
    ...blockColorControls,
    { key: "accentTextColor", label: "On Accent", group: "Appearance", type: "color" },
    { key: "errorColor", label: "Error", group: "Appearance", type: "color" },
    radiusControl,
  ],
  contrastPairs: [
    ...blockContrastPairs,
    { label: "Button text", foreground: "accentTextColor", background: "accentColor" },
    { label: "Errors", foreground: "errorColor", background: "backgroundColor" },
  ],
  brand: { ...blockBrand, accentTextColor: "onPrimary", borderRadius: "radius" },
  explainer: {
    summary: "A form that says what's wrong where it's wrong, and never loses what people wrote.",
    steps: [
      {
        title: "Focus goes to the first problem",
        body: "Sending with something missing marks each field, ties the message to it, and moves focus to the first one, so nobody hunts for what went wrong.",
        diagram: "first-error-focus",
      },
      {
        title: "Results are announced",
        body: "If sending fails, a status message says so and the text stays in the form. If it works, focus moves to the thank-you.",
        diagram: "live-region",
      },
    ],
  },
  presets: [
    ...themePresets(
      { accentColor: "#0F766E", accentTextColor: "#FFFFFF", errorColor: "#B91C1C" },
      { accentColor: "#5EEAD4", accentTextColor: "#1C1917", errorColor: "#FCA5A5" },
    ),
  ],

  version: "1.0.0",
  dependencies: [],
  styling: "tailwind",
  clientComponent: true,
  component: ContactForm,
  defaults: contactFormDefaults,
};
