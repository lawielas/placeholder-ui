import { z } from "zod";

import { hexColor, listOf, requiredText } from "../../shared/schema";
import type { ComponentDefinition } from "../../types";

import { Accordion, accordionDefaults, type AccordionConfig } from "./component";

export const accordion: ComponentDefinition<AccordionConfig> = {
  id: "accordion",
  name: "Accordion",
  description: "Sections that open and close smoothly, with full keyboard support.",
  category: "navigation",
  tags: ["accordion", "faq", "collapse", "disclosure", "expand", "sections", "animated"],
  version: "1.0.0",

  dependencies: [],
  styling: "tailwind",
  clientComponent: true,

  component: Accordion,
  defaults: accordionDefaults,

  schema: z
    .object({
      items: listOf(z.object({ title: requiredText(100, "Give this section a title."), content: z.string().max(400) }).strict(), 1, 10, "section"),
      allowMultiple: z.boolean(),
      defaultOpen: z.number().int().min(0).max(10),
      icon: z.enum(["chevron", "plus"]),
      variant: z.enum(["separated", "joined"]),
      headingLevel: z.enum(["h2", "h3", "h4"]),
      textColor: hexColor,
      mutedColor: hexColor,
      backgroundColor: hexColor,
      borderColor: hexColor,
      accentColor: hexColor,
      borderRadius: z.number().int().min(0).max(28),
    })
    .strict(),

  controls: [
    {
      key: "items",
      label: "Sections",
      type: "list",
      group: "Content",
      itemLabel: "Section",
      min: 1,
      max: 10,
      fields: [
        { key: "title", label: "Title", type: "text" },
        { key: "content", label: "Content", type: "textarea" },
      ],
      newItem: { title: "New section", content: "What this section says." },
    },
    {
      key: "headingLevel",
      label: "Heading Level",
      type: "select",
      group: "Content",
      description: "Match your page outline, e.g. h3 under an h2 section title.",
      options: [
        { label: "h2", value: "h2" },
        { label: "h3", value: "h3" },
        { label: "h4", value: "h4" },
      ],
    },
    { key: "allowMultiple", label: "Several Open at Once", type: "boolean", group: "Behavior" },
    { key: "defaultOpen", label: "Open at Start", type: "number", group: "Behavior", min: 0, max: 10, step: 1, description: "Which section starts open (1 is the first); 0 for none." },
    {
      key: "icon",
      label: "Icon",
      type: "select",
      group: "Appearance",
      options: [
        { label: "Chevron", value: "chevron" },
        { label: "Plus", value: "plus" },
      ],
    },
    {
      key: "variant",
      label: "Style",
      type: "select",
      group: "Appearance",
      options: [
        { label: "Separate cards", value: "separated" },
        { label: "One panel", value: "joined" },
      ],
    },
    { key: "textColor", label: "Title Color", type: "color", group: "Appearance" },
    { key: "mutedColor", label: "Content Color", type: "color", group: "Appearance" },
    { key: "backgroundColor", label: "Background", type: "color", group: "Appearance" },
    { key: "borderColor", label: "Border", type: "color", group: "Appearance" },
    { key: "accentColor", label: "Icon & Focus", type: "color", group: "Appearance" },
    { key: "borderRadius", label: "Border Radius", type: "slider", group: "Shape", min: 0, max: 28, step: 1, unit: "px" },
  ],

  contrastPairs: [
    { label: "Titles", foreground: "textColor", background: "backgroundColor" },
    { label: "Content", foreground: "mutedColor", background: "backgroundColor" },
    { label: "Icon", foreground: "accentColor", background: "backgroundColor", kind: "graphic" },
  ],

  brand: { textColor: "text", mutedColor: "muted", backgroundColor: "surface", borderColor: "border", accentColor: "primary", borderRadius: "radius" },

  explainer: {
    summary: "Sections that open and close smoothly, following the WAI-ARIA accordion pattern.",
    steps: [
      {
        title: "Buttons inside headings",
        body: "Each header is a button with aria-expanded and aria-controls, inside a heading so the outline stays intact. Up and Down, Home and End move between headers.",
        diagram: "arrow-keys",
      },
      {
        title: "Closed means gone",
        body: "Collapsed panels animate to zero height and are inert, so their content can't be tabbed to or read until opened.",
        diagram: "inert-reveal",
      },
      {
        title: "Motion that respects people",
        body: "Opening and closing animate only when the system allows motion.",
        diagram: "reduced-motion",
      },
    ],
  },

  presets: [
    { id: "cards", name: "Cards", values: { variant: "separated", icon: "chevron" } },
    { id: "panel", name: "One panel", values: { variant: "joined", icon: "plus", borderRadius: 16 } },
    { group: "Theme", id: "light", name: "Light", values: { backgroundColor: "#FFFFFF", textColor: "#1C1917", mutedColor: "#57534E", borderColor: "#E7E5E4", accentColor: "#6D28D9" } },
    { group: "Theme", id: "dark", name: "Dark", values: { backgroundColor: "#1C1917", textColor: "#FAFAF9", mutedColor: "#D6D3D1", borderColor: "#44403C", accentColor: "#C4B5FD" } },
    { id: "multi", name: "Open several", values: { allowMultiple: true, defaultOpen: 0 } },
  ],
};
