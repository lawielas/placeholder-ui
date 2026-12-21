import { z } from "zod";

import { blockBrand, blockColorControls, blockColorSchema, headingLevel, radiusControl } from "../../shared/blocks";
import { listOf, requiredText } from "../../shared/schema";
import type { ComponentDefinition } from "../../types";

import { Testimonials, testimonialsDefaults, type TestimonialsConfig } from "./component";

export const testimonials: ComponentDefinition<TestimonialsConfig> = {
  id: "testimonials",
  name: "Testimonials",
  description: "Customer quotes in a staggered grid, with a featured first quote.",
  category: "blocks",
  tags: ["testimonials", "quotes", "reviews", "social proof", "customers", "landing page", "section", "block"],
  version: "1.0.0",
  layout: "block",

  dependencies: [],
  styling: "tailwind",
  clientComponent: false,

  component: Testimonials,
  defaults: testimonialsDefaults,

  schema: z
    .object({
      title: z.string().trim().min(1, "Give the section a title.").max(80),
      subtitle: z.string().max(200),
      quotes: listOf(z.object({ quote: requiredText(400, "Write the quote."), name: requiredText(60, "Say who said it."), role: z.string().max(80) }).strict(), 1, 6, "quote"),
      featuredFirst: z.boolean(),
      headingLevel,
      ...blockColorSchema,
      borderRadius: z.number().int().min(0).max(28),
    })
    .strict(),

  controls: [
    { key: "title", label: "Title", type: "text", group: "Content" },
    { key: "subtitle", label: "Subtitle", type: "text", multiline: true, group: "Content" },
    {
      key: "quotes",
      label: "Quotes",
      type: "list",
      group: "Quotes",
      itemLabel: "Quote",
      min: 1,
      max: 6,
      fields: [
        { key: "quote", label: "Quote", type: "textarea" },
        { key: "name", label: "Name", type: "text" },
        { key: "role", label: "Role and company", type: "text" },
      ],
      newItem: { quote: "It just works, and our customers noticed.", name: "Alex Kim", role: "Founder, Northstar" },
    },
    { key: "featuredFirst", label: "Feature the First Quote", type: "boolean", group: "Quotes" },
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
    radiusControl,
  ],

  contrastPairs: [
    { label: "Text", foreground: "textColor", background: "backgroundColor" },
    { label: "Muted text", foreground: "mutedColor", background: "backgroundColor" },
    { label: "Quote marks", foreground: "accentColor", background: "backgroundColor", kind: "graphic" },
  ],

  brand: { ...blockBrand, borderRadius: "radius" },

  presets: [
    { id: "featured", name: "Featured first", values: { featuredFirst: true } },
    { id: "even", name: "Even", values: { featuredFirst: false } },
    { group: "Theme", id: "light", name: "Light", values: { backgroundColor: "#FAFAF9", textColor: "#1C1917", mutedColor: "#57534E", accentColor: "#6D28D9", borderColor: "#E7E5E4" } },
    { group: "Theme", id: "dark", name: "Dark", values: { backgroundColor: "#0C0A09", textColor: "#FAFAF9", mutedColor: "#A8A29E", accentColor: "#A78BFA", borderColor: "#292524" } },
  ],
};
