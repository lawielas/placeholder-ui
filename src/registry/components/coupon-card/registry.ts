import { z } from "zod";

import type { ComponentDefinition } from "../../types";

import { CouponCard, couponCardDefaults, type CouponCardConfig } from "./component";

const hexColor = z.string().regex(/^#[0-9a-fA-F]{6}$/);

export const couponCard: ComponentDefinition<CouponCardConfig> = {
  id: "coupon-card",
  name: "Coupon Card",
  description: "A ticket-shaped coupon with notched edges and a one-click copy code.",
  category: "cards",
  tags: ["coupon", "ticket", "promo", "discount", "voucher", "code", "copy", "sale", "card"],
  version: "1.0.0",

  dependencies: [],
  styling: "tailwind",
  clientComponent: true,

  component: CouponCard,
  defaults: couponCardDefaults,

  schema: z
    .object({
      amount: z.string().trim().min(1, "Write the offer, e.g. 25% off.").max(20),
      title: z.string().max(40),
      description: z.string().max(120),
      code: z.string().trim().min(1, "Write the code.").max(24),
      expires: z.string().max(40),
      copyLabel: z.string().trim().min(1).max(16),
      copiedLabel: z.string().trim().min(1).max(16),
      backgroundColor: hexColor,
      textColor: hexColor,
      stubColor: hexColor,
      stubTextColor: hexColor,
      borderRadius: z.number().int().min(0).max(28),
    })
    .strict(),

  controls: [
    { key: "amount", label: "Offer", type: "text", group: "Content" },
    { key: "title", label: "Title", type: "text", group: "Content" },
    { key: "description", label: "Description", type: "text", group: "Content" },
    { key: "expires", label: "Expiry Note", type: "text", group: "Content" },
    { key: "code", label: "Code", type: "text", group: "Code" },
    { key: "copyLabel", label: "Copy Button", type: "text", group: "Code" },
    { key: "copiedLabel", label: "Copied Text", type: "text", group: "Code" },
    { key: "backgroundColor", label: "Ticket", type: "color", group: "Appearance" },
    { key: "textColor", label: "Ticket Text", type: "color", group: "Appearance" },
    { key: "stubColor", label: "Stub", type: "color", group: "Appearance" },
    { key: "stubTextColor", label: "Stub Text", type: "color", group: "Appearance" },
    { key: "borderRadius", label: "Border Radius", type: "slider", group: "Shape", min: 0, max: 28, step: 1, unit: "px" },
  ],

  contrastPairs: [
    { label: "Ticket text", foreground: "textColor", background: "backgroundColor" },
    { label: "Stub text", foreground: "stubTextColor", background: "stubColor" },
  ],

  brand: { backgroundColor: "surface", textColor: "text", stubColor: "primary", stubTextColor: "onPrimary", borderRadius: "radius" },

  presets: [
    { id: "violet", name: "Violet", values: { stubColor: "#6D28D9", stubTextColor: "#FFFFFF" } },
    { id: "sunrise", name: "Sunrise", values: { backgroundColor: "#FFFBEB", textColor: "#451A03", stubColor: "#F59E0B", stubTextColor: "#1C1917", amount: "Free shipping", title: "Weekend only", code: "SHIPFREE" } },
    { id: "midnight", name: "Midnight", values: { backgroundColor: "#1C1917", textColor: "#FAFAF9", stubColor: "#F43F5E", stubTextColor: "#1C1917" } },
  ],
};
