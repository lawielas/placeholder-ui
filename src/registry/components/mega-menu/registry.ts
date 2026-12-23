import { z } from "zod";

import { logoControl } from "../../shared/blocks";
import { hexColor, href, listOf, logoImage, requiredText } from "../../shared/schema";
import type { ComponentDefinition } from "../../types";

import { MegaMenu, megaMenuDefaults, type MegaMenuConfig } from "./component";

const link = z.object({ label: requiredText(30, "Give this link a name."), href }).strict();

export const megaMenu: ComponentDefinition<MegaMenuConfig> = {
  id: "mega-menu",
  name: "Mega Menu",
  description:
    "A top navigation bar whose items open wide panels of links, with a gliding highlight, search and a phone menu.",
  category: "navigation",
  tags: ["mega menu", "navbar", "top nav", "header", "dropdown", "navigation", "menu", "search", "responsive"],
  version: "1.0.0",

  card: "wide",

  dependencies: [],
  styling: "tailwind",
  clientComponent: true,

  component: MegaMenu,
  defaults: megaMenuDefaults,

  schema: z
    .object({
      brand: z.string().trim().min(1, "Give the menu a brand name.").max(24),
      logo: logoImage,
      menus: listOf(
        z
          .object({
            label: requiredText(20, "Give this item a name."),
            href,
            description: z.string().max(120),
            links: listOf(link, 0, 8, "link"),
          })
          .strict(),
        1,
        6,
        "item",
      ),
      openOnHover: z.boolean(),
      showSearch: z.boolean(),
      secondaryLabel: z.string().max(20),
      ctaLabel: z.string().max(24),
      showCta: z.boolean(),
      backgroundColor: hexColor,
      textColor: hexColor,
      mutedColor: hexColor,
      accentColor: hexColor,
      ctaTextColor: hexColor,
      borderColor: hexColor,
      height: z.number().int().min(48).max(88),
      maxWidth: z.number().int().min(320).max(1280),
      borderRadius: z.number().int().min(0).max(24),
    })
    .strict(),

  controls: [
    { key: "brand", label: "Brand", type: "text", group: "Content" },
    logoControl("Content"),
    {
      key: "menus",
      label: "Menu Items",
      type: "list",
      group: "Content",
      itemLabel: "Item",
      min: 1,
      max: 6,
      fields: [
        { key: "label", label: "Name", type: "text" },
        { key: "href", label: "Link", type: "text", placeholder: "/product" },
        { key: "description", label: "Description", type: "textarea", description: "Shown in the panel next to the links." },
        { key: "links", label: "Panel Links", type: "links", max: 8 },
      ],
      newItem: { label: "Company", href: "/about", description: "Who we are and what we're building.", links: [{ label: "About", href: "/about" }, { label: "Careers", href: "/careers" }] },
      description: "An item with panel links opens a panel; without, it's a plain link.",
    },
    { key: "showSearch", label: "Search", type: "boolean", group: "Content" },
    { key: "secondaryLabel", label: "Secondary Link", type: "text", group: "Content", description: "Empty hides it." },
    { key: "showCta", label: "Show Button", type: "boolean", group: "Content" },
    { key: "ctaLabel", label: "Button Label", type: "text", group: "Content", visibleWhen: { key: "showCta", equals: true } },
    { key: "openOnHover", label: "Open on Hover", type: "boolean", group: "Behavior", description: "Panels always open with a click, Enter or Space too." },
    { key: "backgroundColor", label: "Background", type: "color", group: "Appearance" },
    { key: "textColor", label: "Text Color", type: "color", group: "Appearance" },
    { key: "mutedColor", label: "Link Color", type: "color", group: "Appearance" },
    { key: "accentColor", label: "Accent", type: "color", group: "Appearance" },
    { key: "ctaTextColor", label: "Button Text Color", type: "color", group: "Appearance", visibleWhen: { key: "showCta", equals: true } },
    { key: "borderColor", label: "Border", type: "color", group: "Appearance" },
    { key: "height", label: "Height", type: "slider", group: "Layout & Spacing", min: 48, max: 88, step: 1, unit: "px" },
    { key: "maxWidth", label: "Width", type: "slider", group: "Layout & Spacing", min: 320, max: 1280, step: 10, unit: "px", description: "Below about 768px the items fold into a menu." },
    { key: "borderRadius", label: "Border Radius", type: "slider", group: "Shape", min: 0, max: 24, step: 1, unit: "px" },
  ],

  contrastPairs: [
    { label: "Text", foreground: "textColor", background: "backgroundColor" },
    { label: "Links", foreground: "mutedColor", background: "backgroundColor" },
    { label: "Button text", foreground: "ctaTextColor", background: "accentColor", when: { key: "showCta", equals: true } },
  ],

  brand: {
    backgroundColor: "surface",
    textColor: "text",
    mutedColor: "muted",
    accentColor: "primary",
    ctaTextColor: "onPrimary",
    borderColor: "border",
    borderRadius: "radius",
  },

  presets: [
    {
      group: "Theme",
      id: "light",
      name: "Light",
      values: { backgroundColor: "#FFFFFF", textColor: "#0C0A09", mutedColor: "#57534E", accentColor: "#6D28D9", ctaTextColor: "#FFFFFF", borderColor: "#E7E5E4" },
    },
    {
      group: "Theme",
      id: "dark",
      name: "Dark",
      values: { backgroundColor: "#0C0A09", textColor: "#FAFAF9", mutedColor: "#A8A29E", accentColor: "#A78BFA", ctaTextColor: "#0C0A09", borderColor: "#292524" },
    },
    {
      group: "Theme",
      id: "ocean",
      name: "Ocean",
      values: { backgroundColor: "#F0F9FF", textColor: "#0C4A6E", mutedColor: "#0369A1", accentColor: "#0369A1", ctaTextColor: "#FFFFFF", borderColor: "#BAE6FD" },
    },
    { group: "Size", id: "desktop", name: "Desktop", values: { maxWidth: 1040 } },
    { group: "Size", id: "mobile", name: "Mobile", values: { maxWidth: 380 } },
  ],
};
