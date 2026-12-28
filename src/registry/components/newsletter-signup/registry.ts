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
import { hexColor, requiredText } from "../../shared/schema";
import type { ComponentDefinition } from "../../types";

import { NewsletterSignup, newsletterSignupDefaults, type NewsletterSignupConfig } from "./component";

export const newsletterSignup: ComponentDefinition<NewsletterSignupConfig> = {
  id: "newsletter-signup",
  name: "Newsletter Signup",
  description: "One email field with a clear promise, kind errors and an announced result. Centered, split or on a card.",
  category: "blocks",
  tags: ["newsletter", "subscribe", "email", "signup", "form", "section", "block", "landing page"],
  layout: "block",
  schema: z
    .object({
      headingLevel,
      ...blockColorSchema,
      borderRadius: z.number().int().min(0).max(28),
      title: requiredText(80),
      subtitle: z.string().max(200),
      placeholder: z.string().max(40),
      buttonLabel: requiredText(24),
      note: z.string().max(100),
      successText: requiredText(100),
      layout: z.enum(["centered", "split", "card"]),
      accentTextColor: hexColor,
      errorColor: hexColor,
    })
    .strict(),
  controls: [
    { key: "title", label: "Title", group: "Content", type: "text" },
    { key: "subtitle", label: "Subtitle", group: "Content", type: "text", multiline: true },
    {
      key: "placeholder",
      label: "Placeholder",
      group: "Content",
      type: "text",
      description: "An example, not a replacement for the label.",
    },
    { key: "buttonLabel", label: "Button", group: "Content", type: "text" },
    { key: "note", label: "Note", group: "Content", type: "text", description: "Say how often you write and how to stop." },
    { key: "successText", label: "Success Text", group: "Content", type: "text" },
    {
      key: "layout",
      label: "Layout",
      group: "Layout",
      type: "select",
      options: [
        { label: "Centered", value: "centered" },
        { label: "Split", value: "split" },
        { label: "Card", value: "card" },
      ],
    },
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
  presets: [
    { id: "centered", name: "Centered", values: { layout: "centered" } },
    { id: "split", name: "Split", values: { layout: "split" } },
    { id: "card", name: "Card", values: { layout: "card" } },
    ...themePresets(
      { accentColor: "#BE123C", accentTextColor: "#FFFFFF", errorColor: "#B91C1C" },
      { accentColor: "#FDA4AF", accentTextColor: "#1C1917", errorColor: "#FCA5A5" },
    ),
  ],

  version: "1.0.0",
  dependencies: [],
  styling: "tailwind",
  clientComponent: true,
  component: NewsletterSignup,
  defaults: newsletterSignupDefaults,
};
