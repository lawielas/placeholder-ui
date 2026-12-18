import { z } from "zod";

import type { ComponentDefinition } from "../../types";

import { PricingSection, pricingSectionDefaults, type PricingSectionConfig } from "./component";

const hexColor = z.string().regex(/^#[0-9a-fA-F]{6}$/);
// Page anchors, site paths, web and mail links only (never javascript:).
const href = z
  .string()
  .max(300)
  .regex(/^(#[\w-]*|\/[^\s]*|https?:\/\/[^\s]+|mailto:[^\s]+)$/, "Use a link like /signup, #plans or https://…");

export const pricingSection: ComponentDefinition<PricingSectionConfig> = {
  id: "pricing-section",
  name: "Pricing Section",
  description: "Up to three plans with features, a featured plan and a monthly/yearly switch.",
  category: "blocks",
  tags: ["pricing", "plans", "tiers", "subscription", "billing", "saas", "marketing", "section", "block"],
  version: "1.0.0",
  layout: "block",

  dependencies: [],
  styling: "tailwind",
  clientComponent: true,

  component: PricingSection,
  defaults: pricingSectionDefaults,

  schema: z
    .object({
      title: z.string().trim().min(1, "Give the section a title.").max(80),
      subtitle: z.string().max(160),
      plans: z
        .string()
        .max(1500)
        .refine((value) => {
          const lines = value.split("\n").filter((line) => line.trim());
          return lines.length >= 1 && lines.length <= 3 && lines.every((line) => /^[^|]+\|\s*\d+(\.\d+)?\s*(\||$)/.test(line));
        }, 'One to three plans, one per line, starting "Name | Monthly price".'),
      featured: z.number().int().min(0).max(3),
      featuredLabel: z.string().max(24),
      currency: z.string().max(3),
      showBillingToggle: z.boolean(),
      yearlyDiscount: z.number().int().min(0).max(50),
      ctaHref: href,
      footnote: z.string().max(120),
      headingLevel: z.enum(["h1", "h2"]),
      backgroundColor: hexColor,
      textColor: hexColor,
      mutedColor: hexColor,
      accentColor: hexColor,
      accentTextColor: hexColor,
      borderColor: hexColor,
      borderRadius: z.number().int().min(0).max(28),
    })
    .strict(),

  controls: [
    { key: "title", label: "Title", type: "text", group: "Content" },
    { key: "subtitle", label: "Subtitle", type: "text", group: "Content" },
    { key: "footnote", label: "Footnote", type: "text", group: "Content", description: "Leave empty to hide it." },
    {
      key: "plans",
      label: "Plans",
      type: "text",
      multiline: true,
      group: "Plans",
      description: 'One per line: "Name | Monthly price | Description | Feature; Feature | Button". Up to 3.',
    },
    { key: "featured", label: "Featured Plan", type: "slider", group: "Plans", min: 0, max: 3, step: 1, description: "Which plan to highlight, counting from 1. 0 for none." },
    { key: "featuredLabel", label: "Featured Badge", type: "text", group: "Plans" },
    { key: "currency", label: "Currency", type: "text", group: "Plans" },
    { key: "ctaHref", label: "Button Link", type: "text", group: "Plans" },
    { key: "showBillingToggle", label: "Monthly/Yearly Switch", type: "boolean", group: "Billing" },
    {
      key: "yearlyDiscount",
      label: "Yearly Discount",
      type: "slider",
      group: "Billing",
      min: 0,
      max: 50,
      step: 5,
      unit: "%",
      visibleWhen: { key: "showBillingToggle", equals: true },
    },
    {
      key: "headingLevel",
      label: "Heading Level",
      type: "select",
      group: "Layout",
      description: "h1 when it's the page's main heading; plan names follow one level down.",
      options: [
        { label: "h2", value: "h2" },
        { label: "h1", value: "h1" },
      ],
    },
    { key: "backgroundColor", label: "Background", type: "color", group: "Appearance" },
    { key: "textColor", label: "Text", type: "color", group: "Appearance" },
    { key: "mutedColor", label: "Muted Text", type: "color", group: "Appearance" },
    { key: "accentColor", label: "Accent", type: "color", group: "Appearance" },
    { key: "accentTextColor", label: "Text on Accent", type: "color", group: "Appearance" },
    { key: "borderColor", label: "Border", type: "color", group: "Appearance" },
    { key: "borderRadius", label: "Corner Radius", type: "slider", group: "Shape", min: 0, max: 28, step: 1, unit: "px" },
  ],

  contrastPairs: [
    { label: "Text", foreground: "textColor", background: "backgroundColor" },
    { label: "Muted text", foreground: "mutedColor", background: "backgroundColor" },
    { label: "Featured button", foreground: "accentTextColor", background: "accentColor" },
    { label: "Featured border and checks", foreground: "accentColor", background: "backgroundColor", kind: "graphic" },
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
    {
      id: "three",
      name: "Three plans",
      values: (({ title, subtitle, plans, featured, showBillingToggle }) => ({ title, subtitle, plans, featured, showBillingToggle }))(pricingSectionDefaults),
    },
    {
      id: "two",
      name: "Two plans",
      values: {
        title: "One price for individuals, one for teams",
        subtitle: "Every plan includes the full editor and unlimited exports.",
        plans:
          "Personal | 9 | For freelancers and makers | Unlimited documents; Export to PDF and Word; Version history | Get Personal\nTeam | 19 | Per member, for teams of any size | Everything in Personal; Shared workspaces; Comments and approvals; Admin controls | Get Team",
        featured: 2,
        showBillingToggle: true,
      },
    },
    { id: "no-toggle", name: "Monthly only", values: { showBillingToggle: false } },
    { group: "Theme", id: "light", name: "Light", values: { backgroundColor: "#FFFFFF", textColor: "#1C1917", mutedColor: "#57534E", accentColor: "#6D28D9", accentTextColor: "#FFFFFF", borderColor: "#E7E5E4" } },
    { group: "Theme", id: "dark", name: "Dark", values: { backgroundColor: "#0C0A09", textColor: "#FAFAF9", mutedColor: "#A8A29E", accentColor: "#A78BFA", accentTextColor: "#1C1917", borderColor: "#292524" } },
  ],
};
