import { z } from "zod";

import { href, listOf, LOGO_MAX_BYTES, LOGO_TYPES, logoImage, requiredText } from "../../shared/schema";
import { surfaceBrand, surfaceControls, surfacePairs, surfaceSchema, surfaceThemes } from "../../shared/surface";
import type { ComponentDefinition } from "../../types";

import { ProductCard, productCardDefaults, type ProductCardConfig } from "./component";

export const productCard: ComponentDefinition<ProductCardConfig> = {
  id: "product-card",
  name: "Product Card",
  description: "A product with its price, rating, sizes and a button that confirms. Sale prices make sense out loud too.",
  category: "cards",
  tags: ["product", "shop", "ecommerce", "store", "price", "cart", "card", "sale"],
  schema: z
    .object({
      image: logoImage,
      choices: listOf(requiredText(12, "Name this choice."), 0, 8, "choice"),
      ...surfaceSchema,
      badge: z.string().max(16),
      title: requiredText(60),
      detail: z.string().max(80),
      href: href,
      price: z.number().min(0).max(100000),
      oldPrice: z.number().min(0).max(100000),
      currency: z.enum(["USD", "EUR", "GBP", "JPY"]),
      rating: z.number().min(0).max(5),
      reviews: z.number().int().min(0).max(100000),
      choiceLabel: requiredText(20),
      buttonLabel: requiredText(24),
      addedLabel: requiredText(24),
      width: z.number().int().min(220).max(440),
      borderRadius: z.number().int().min(0).max(28),
    })
    .strict(),
  controls: [
    {
      key: "image",
      label: "Photo",
      type: "image",
      group: "Content",
      accept: LOGO_TYPES,
      maxBytes: LOGO_MAX_BYTES,
      description: "A small file for the preview. In your app, pass the photo's address.",
    },
    { key: "badge", label: "Badge", group: "Content", type: "text", description: "Leave empty to hide it." },
    { key: "title", label: "Name", group: "Content", type: "text" },
    { key: "detail", label: "Detail", group: "Content", type: "text" },
    { key: "href", label: "Link", group: "Content", type: "text" },
    { key: "price", label: "Price", group: "Price", type: "number", min: 0, max: 100000, step: 0.01 },
    {
      key: "oldPrice",
      label: "Old Price",
      group: "Price",
      type: "number",
      min: 0,
      max: 100000,
      step: 0.01,
      description: "Shown crossed out when it's higher than the price.",
    },
    {
      key: "currency",
      label: "Currency",
      group: "Price",
      type: "select",
      options: [
        { label: "US dollar", value: "USD" },
        { label: "Euro", value: "EUR" },
        { label: "British pound", value: "GBP" },
        { label: "Japanese yen", value: "JPY" },
      ],
    },
    { key: "rating", label: "Rating", group: "Reviews", type: "slider", min: 0, max: 5, step: 0.1 },
    {
      key: "reviews",
      label: "Reviews",
      group: "Reviews",
      type: "number",
      min: 0,
      max: 100000,
      step: 1,
      description: "0 hides the rating.",
    },
    { key: "choiceLabel", label: "Choice Name", group: "Choices", type: "text" },
    { key: "choices", label: "Choices", type: "list", group: "Choices", itemLabel: "Choice", min: 0, max: 8, newItem: "XXL" },
    { key: "buttonLabel", label: "Button", group: "Content", type: "text" },
    { key: "addedLabel", label: "Button, After", group: "Content", type: "text" },
    ...surfaceControls,
    { key: "width", label: "Width", group: "Shape", type: "slider", min: 220, max: 440, step: 10, unit: "px" },
    { key: "borderRadius", label: "Corner Radius", group: "Shape", type: "slider", min: 0, max: 28, step: 1, unit: "px" },
  ],
  contrastPairs: [...surfacePairs],
  brand: { ...surfaceBrand, borderRadius: "radius" },
  presets: [
    { id: "regular", name: "Regular", values: { badge: "New", price: 68, oldPrice: 0 } },
    { id: "sale", name: "On sale", values: { badge: "Sale", price: 49, oldPrice: 68 } },
    ...surfaceThemes("#B45309", "#FCD34D"),
  ],

  version: "1.0.0",
  dependencies: [],
  styling: "tailwind",
  clientComponent: true,
  component: ProductCard,
  defaults: productCardDefaults,
};
