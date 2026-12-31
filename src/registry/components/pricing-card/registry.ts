import { z } from "zod";

import { href, listOf, requiredText } from "../../shared/schema";
import { surfaceBrand, surfaceControls, surfacePairs, surfaceSchema, surfaceThemes } from "../../shared/surface";
import type { ComponentDefinition } from "../../types";

import { PricingCard, pricingCardDefaults, type PricingCardConfig } from "./component";

export const pricingCard: ComponentDefinition<PricingCardConfig> = {
  id: "pricing-card",
  name: "Pricing Card",
  description: "One plan, its price and what's in it. What's missing is said in words, not just a gray cross.",
  category: "cards",
  tags: ["pricing", "plan", "price", "subscription", "tier", "saas", "card"],
  schema: z
    .object({
      features: listOf(requiredText(60, "Name this feature."), 1, 10, "feature"),
      missing: listOf(requiredText(60, "Name this feature."), 0, 6, "feature"),
      ...surfaceSchema,
      plan: requiredText(30),
      text: z.string().max(100),
      badge: z.string().max(24),
      price: requiredText(16),
      period: z.string().max(40),
      buttonLabel: requiredText(30),
      buttonHref: href,
      note: z.string().max(80),
      highlighted: z.boolean(),
      width: z.number().int().min(260).max(480),
      borderRadius: z.number().int().min(0).max(28),
    })
    .strict(),
  controls: [
    { key: "plan", label: "Plan", group: "Content", type: "text" },
    { key: "text", label: "Text", group: "Content", type: "text" },
    { key: "badge", label: "Badge", group: "Content", type: "text", description: "Leave empty to hide it." },
    { key: "price", label: "Price", group: "Price", type: "text" },
    { key: "period", label: "Period", group: "Price", type: "text" },
    {
      key: "features",
      label: "Included",
      type: "list",
      group: "Features",
      itemLabel: "Feature",
      min: 1,
      max: 10,
      newItem: "One more good thing",
    },
    { key: "missing", label: "Not Included", type: "list", group: "Features", itemLabel: "Feature", min: 0, max: 6, newItem: "Audit log" },
    { key: "buttonLabel", label: "Button", group: "Action", type: "text" },
    { key: "buttonHref", label: "Link", group: "Action", type: "text" },
    { key: "note", label: "Note", group: "Action", type: "text" },
    { key: "highlighted", label: "Highlight", group: "Appearance", type: "boolean" },
    ...surfaceControls,
    { key: "width", label: "Width", group: "Shape", type: "slider", min: 260, max: 480, step: 10, unit: "px" },
    { key: "borderRadius", label: "Corner Radius", group: "Shape", type: "slider", min: 0, max: 28, step: 1, unit: "px" },
  ],
  contrastPairs: [...surfacePairs],
  brand: { ...surfaceBrand, borderRadius: "radius" },
  presets: [
    {
      id: "popular",
      name: "Popular",
      values: {
        plan: "Team",
        text: "For groups who ship together.",
        badge: "Most popular",
        price: "$24",
        period: "per person, per month",
        highlighted: true,
        features: pricingCardDefaults.features,
        missing: ["Single sign-on"],
      },
    },
    {
      id: "free",
      name: "Free",
      values: {
        plan: "Solo",
        text: "For trying things out.",
        badge: "",
        price: "$0",
        period: "forever",
        highlighted: false,
        features: ["Three projects", "Every component", "Community help"],
        missing: ["Shared brand kits", "Comments and approvals"],
      },
    },
    ...surfaceThemes("#0F766E", "#5EEAD4"),
  ],

  version: "1.0.0",
  dependencies: [],
  styling: "tailwind",
  clientComponent: false,
  component: PricingCard,
  defaults: pricingCardDefaults,
};
