import { z } from "zod";

import { blockBrand, headingLevel, headingLevelControl, radiusControl, themePresets } from "../../shared/blocks";
import { hexColor, href, listOf, requiredText } from "../../shared/schema";
import type { ComponentDefinition } from "../../types";

import { PricingSection, pricingSectionDefaults, type PricingSectionConfig } from "./component";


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
      plans: listOf(
        z
          .object({
            name: requiredText(30, "Name this plan."),
            price: z.number({ error: "Enter a monthly price." }).min(0, "Prices can't be negative.").max(100000),
            description: z.string().max(120),
            features: z.array(requiredText(60, "Write the feature, or remove it.")).max(8, "Up to 8 features."),
            cta: requiredText(24, "Label the button."),
          })
          .strict(),
        1,
        3,
        "plan",
      ),
      featured: z.number().int().min(0).max(3),
      featuredLabel: z.string().max(24),
      currency: z.string().max(3),
      showBillingToggle: z.boolean(),
      yearlyDiscount: z.number().int().min(0).max(50),
      ctaHref: href,
      footnote: z.string().max(120),
      headingLevel,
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
      type: "list",
      group: "Plans",
      itemLabel: "Plan",
      min: 1,
      max: 3,
      fields: [
        { key: "name", label: "Name", type: "text" },
        { key: "price", label: "Monthly price", type: "number", min: 0, step: 1 },
        { key: "description", label: "Description", type: "text" },
        { key: "features", label: "Features", type: "strings", itemLabel: "Feature", max: 8 },
        { key: "cta", label: "Button", type: "text" },
      ],
      newItem: { name: "Enterprise", price: 99, description: "For organizations with advanced needs", features: ["SSO and audit logs", "Dedicated support"], cta: "Contact sales" },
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
    headingLevelControl("h1 when it's the page's main heading; plan names"),
    { key: "backgroundColor", label: "Background", type: "color", group: "Appearance" },
    { key: "textColor", label: "Text", type: "color", group: "Appearance" },
    { key: "mutedColor", label: "Muted Text", type: "color", group: "Appearance" },
    { key: "accentColor", label: "Accent", type: "color", group: "Appearance" },
    { key: "accentTextColor", label: "Text on Accent", type: "color", group: "Appearance" },
    { key: "borderColor", label: "Border", type: "color", group: "Appearance" },
    radiusControl,
  ],

  contrastPairs: [
    { label: "Text", foreground: "textColor", background: "backgroundColor" },
    { label: "Muted text", foreground: "mutedColor", background: "backgroundColor" },
    { label: "Featured button", foreground: "accentTextColor", background: "accentColor" },
    { label: "Featured border and checks", foreground: "accentColor", background: "backgroundColor", kind: "graphic" },
  ],

  brand: { ...blockBrand, accentTextColor: "onPrimary", borderRadius: "radius" },

  explainer: {
    summary: "Up to three plans, a monthly/yearly switch and buttons that say which plan they're for.",
    steps: [
      {
        title: "A clear billing switch",
        body: "Monthly and Yearly are two buttons with aria-pressed; prices update in place with the yearly discount applied.",
        diagram: "toggle-pair",
      },
      {
        title: "Buttons with context",
        body: "Three “Get started” buttons would sound the same out of context, so each carries hidden text naming its plan, like “Get started, Pro plan”.",
        diagram: "live-region",
      },
      {
        title: "Lays out by its own width",
        body: "Container queries, not screen size, decide whether plans sit side by side or stack at a readable width, so it fits a sidebar or a full-width page the same way.",
        diagram: "container-query",
      },
      {
        title: "One file, shared parts",
        body: "The heading, icons and logo are shared with our other blocks in the repo, then inlined when you copy, so the file still needs only React and you can edit any part of it.",
        diagram: "standalone-file",
      },
    ],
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
          [
          { name: "Personal", price: 9, description: "For freelancers and makers", features: ["Unlimited documents", "Export to PDF and Word", "Version history"], cta: "Get Personal" },
          { name: "Team", price: 19, description: "Per member, for teams of any size", features: ["Everything in Personal", "Shared workspaces", "Comments and approvals", "Admin controls"], cta: "Get Team" },
        ],
        featured: 2,
        showBillingToggle: true,
      },
    },
    { id: "no-toggle", name: "Monthly only", values: { showBillingToggle: false } },
    ...themePresets({ accentTextColor: "#FFFFFF" }, { accentTextColor: "#1C1917" }),
  ],
};
