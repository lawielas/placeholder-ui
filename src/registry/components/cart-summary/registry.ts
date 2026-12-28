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
import { hexColor, href, listOf, requiredText } from "../../shared/schema";
import type { ComponentDefinition } from "../../types";

import { CartSummary, cartSummaryDefaults, type CartSummaryConfig } from "./component";

export const cartSummary: ComponentDefinition<CartSummaryConfig> = {
  id: "cart-summary",
  name: "Cart Summary",
  description: "A shopping cart with quantities, shipping, tax and a total that's announced as it changes.",
  category: "blocks",
  tags: ["cart", "checkout", "shop", "ecommerce", "store", "order", "basket", "section", "block"],
  layout: "block",
  schema: z
    .object({
      items: listOf(
        z
          .object({
            name: requiredText(60, "Name this item."),
            detail: z.string().max(60),
            price: z.number().min(0).max(1_000_000),
            quantity: z.number().int().min(1).max(99),
          })
          .strict(),
        0,
        10,
        "item",
      ),
      headingLevel,
      ...blockColorSchema,
      borderRadius: z.number().int().min(0).max(28),
      title: requiredText(60),
      currency: z.enum(["USD", "EUR", "GBP", "JPY"]),
      shipping: z.number().int().min(0).max(1000),
      freeShippingOver: z.number().int().min(0).max(10000),
      taxPercent: z.number().min(0).max(30),
      buttonLabel: requiredText(30),
      emptyText: requiredText(80),
      shopLabel: z.string().max(30),
      shopHref: href,
      accentTextColor: hexColor,
    })
    .strict(),
  controls: [
    { key: "title", label: "Title", group: "Content", type: "text" },
    {
      key: "items",
      label: "Items",
      type: "list",
      group: "Content",
      itemLabel: "Item",
      min: 0,
      max: 10,
      fields: [
        { key: "name", label: "Name", type: "text" },
        { key: "detail", label: "Detail", type: "text" },
        { key: "price", label: "Price", type: "number", min: 0, max: 1000000, step: 0.01 },
        { key: "quantity", label: "Quantity", type: "number", min: 1, max: 99, step: 1 },
      ],
      newItem: { name: "Another thing", detail: "", price: 20, quantity: 1 },
    },
    {
      key: "currency",
      label: "Currency",
      group: "Prices",
      type: "select",
      options: [
        { label: "US dollar", value: "USD" },
        { label: "Euro", value: "EUR" },
        { label: "British pound", value: "GBP" },
        { label: "Japanese yen", value: "JPY" },
      ],
    },
    { key: "shipping", label: "Shipping", group: "Prices", type: "number", min: 0, max: 1000, step: 1 },
    {
      key: "freeShippingOver",
      label: "Free Shipping Over",
      group: "Prices",
      type: "number",
      min: 0,
      max: 10000,
      step: 1,
      description: "0 turns it off.",
    },
    { key: "taxPercent", label: "Tax", group: "Prices", type: "slider", min: 0, max: 30, step: 0.5, unit: "%" },
    { key: "buttonLabel", label: "Button", group: "Content", type: "text" },
    { key: "emptyText", label: "Empty Text", group: "Content", type: "text", description: "Remove every item to see it." },
    { key: "shopLabel", label: "Shop Link", group: "Content", type: "text" },
    { key: "shopHref", label: "Shop URL", group: "Content", type: "text" },
    titleLevelControl,
    ...blockColorControls,
    { key: "accentTextColor", label: "On Accent", group: "Appearance", type: "color" },
    radiusControl,
  ],
  contrastPairs: [...blockContrastPairs, { label: "Button text", foreground: "accentTextColor", background: "accentColor" }],
  brand: { ...blockBrand, accentTextColor: "onPrimary", borderRadius: "radius" },
  presets: [
    ...themePresets({ accentColor: "#15803D", accentTextColor: "#FFFFFF" }, { accentColor: "#86EFAC", accentTextColor: "#1C1917" }),
  ],

  version: "1.0.0",
  dependencies: [],
  styling: "tailwind",
  clientComponent: true,
  component: CartSummary,
  defaults: cartSummaryDefaults,
};
