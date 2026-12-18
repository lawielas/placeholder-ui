import { z } from "zod";

import type { ComponentDefinition } from "../../types";

import { HeroSection, heroSectionDefaults, type HeroSectionConfig } from "./component";

const hexColor = z.string().regex(/^#[0-9a-fA-F]{6}$/);
// Page anchors, site paths, web and mail links only (never javascript:).
const href = z
  .string()
  .max(300)
  .regex(/^(#[\w-]*|\/[^\s]*|https?:\/\/[^\s]+|mailto:[^\s]+)$/, "Use a link like /pricing, #features or https://…");

export const heroSection: ComponentDefinition<HeroSectionConfig> = {
  id: "hero-section",
  name: "Hero Section",
  description: "A landing page hero with a highlighted headline, two calls to action and a product preview.",
  category: "blocks",
  tags: ["hero", "landing page", "header", "marketing", "cta", "section", "block", "above the fold"],
  version: "1.0.0",
  layout: "block",

  dependencies: [],
  styling: "tailwind",
  clientComponent: false,

  component: HeroSection,
  defaults: heroSectionDefaults,

  schema: z
    .object({
      badge: z.string().max(48),
      headline: z.string().trim().min(1, "A hero needs a headline.").max(90),
      highlight: z.string().max(40),
      subheading: z.string().max(240),
      primaryLabel: z.string().max(28),
      primaryHref: href,
      secondaryLabel: z.string().max(28),
      secondaryHref: href,
      proof: z.string().max(60),
      layout: z.enum(["centered", "split"]),
      backdrop: z.enum(["none", "dots", "glow"]),
      headingLevel: z.enum(["h1", "h2"]),
      backgroundColor: hexColor,
      textColor: hexColor,
      mutedColor: hexColor,
      accentColor: hexColor,
      accentTextColor: hexColor,
      borderColor: hexColor,
      borderRadius: z.number().int().min(0).max(24),
    })
    .strict(),

  controls: [
    { key: "badge", label: "Badge", type: "text", group: "Content", description: "Leave empty to hide it." },
    { key: "headline", label: "Headline", type: "text", multiline: true, group: "Content" },
    { key: "highlight", label: "Highlight", type: "text", group: "Content", description: "A word or phrase from the headline to color with the accent." },
    { key: "subheading", label: "Subheading", type: "text", multiline: true, group: "Content" },
    { key: "proof", label: "Social Proof", type: "text", group: "Content", description: "Leave empty to hide it." },
    { key: "primaryLabel", label: "Primary Button", type: "text", group: "Actions", description: "Leave empty to hide it." },
    { key: "primaryHref", label: "Primary Link", type: "text", group: "Actions" },
    { key: "secondaryLabel", label: "Secondary Button", type: "text", group: "Actions", description: "Leave empty to hide it." },
    { key: "secondaryHref", label: "Secondary Link", type: "text", group: "Actions" },
    {
      key: "layout",
      label: "Layout",
      type: "select",
      group: "Layout",
      options: [
        { label: "Split, with product preview", value: "split" },
        { label: "Centered", value: "centered" },
      ],
    },
    {
      key: "backdrop",
      label: "Backdrop",
      type: "select",
      group: "Layout",
      options: [
        { label: "Accent glow", value: "glow" },
        { label: "Dots", value: "dots" },
        { label: "None", value: "none" },
      ],
    },
    {
      key: "headingLevel",
      label: "Heading Level",
      type: "select",
      group: "Layout",
      description: "h1 when it's the top of the page, h2 under another heading.",
      options: [
        { label: "h1", value: "h1" },
        { label: "h2", value: "h2" },
      ],
    },
    { key: "backgroundColor", label: "Background", type: "color", group: "Appearance" },
    { key: "textColor", label: "Text", type: "color", group: "Appearance" },
    { key: "mutedColor", label: "Muted Text", type: "color", group: "Appearance" },
    { key: "accentColor", label: "Accent", type: "color", group: "Appearance" },
    { key: "accentTextColor", label: "Text on Accent", type: "color", group: "Appearance" },
    { key: "borderColor", label: "Border", type: "color", group: "Appearance" },
    { key: "borderRadius", label: "Corner Radius", type: "slider", group: "Shape", min: 0, max: 24, step: 1, unit: "px" },
  ],

  contrastPairs: [
    { label: "Headline", foreground: "textColor", background: "backgroundColor" },
    { label: "Subheading", foreground: "mutedColor", background: "backgroundColor" },
    { label: "Highlight", foreground: "accentColor", background: "backgroundColor", kind: "large-text" },
    { label: "Primary button", foreground: "accentTextColor", background: "accentColor" },
  ],

  brand: {
    backgroundColor: "surface",
    textColor: "text",
    mutedColor: "muted",
    accentColor: "primary",
    accentTextColor: "onPrimary",
    borderColor: "border",
    borderRadius: "radius",
  },

  presets: [
    { id: "split", name: "Product", values: { layout: "split", backdrop: "glow" } },
    {
      id: "centered",
      name: "Centered",
      values: {
        layout: "centered",
        backdrop: "dots",
        badge: "Open source and free",
        headline: "The calmest way to run your team's week",
        highlight: "calmest",
        subheading: "Plans, check-ins and decisions in one quiet place, so the work gets the attention.",
        primaryLabel: "Start for free",
        secondaryLabel: "Read the docs",
        proof: "No credit card needed",
      },
    },
    { group: "Theme", id: "light", name: "Light", values: { backgroundColor: "#FFFFFF", textColor: "#1C1917", mutedColor: "#57534E", accentColor: "#6D28D9", accentTextColor: "#FFFFFF", borderColor: "#E7E5E4" } },
    { group: "Theme", id: "dark", name: "Dark", values: { backgroundColor: "#0C0A09", textColor: "#FAFAF9", mutedColor: "#A8A29E", accentColor: "#A78BFA", accentTextColor: "#1C1917", borderColor: "#292524" } },
  ],
};
