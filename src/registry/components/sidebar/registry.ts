import { z } from "zod";

import { logoControl } from "../../shared/blocks";
import { ICONS } from "../../shared/icons";
import { hexColor, href, iconPath, listOf, logoImage, requiredText } from "../../shared/schema";
import type { ComponentDefinition } from "../../types";

import { Sidebar, sidebarDefaults, type SidebarConfig } from "./component";

export const sidebar: ComponentDefinition<SidebarConfig> = {
  id: "sidebar",
  name: "Sidebar",
  description:
    "An app sidebar with sections, badges and a sliding highlight. It folds to an icon rail and becomes a top bar on phones.",
  category: "navigation",
  tags: ["sidebar", "side nav", "navigation", "app shell", "dashboard", "menu", "collapsible", "rail", "drawer", "layout"],
  version: "1.0.0",
  layout: "block",

  dependencies: [],
  styling: "tailwind",
  clientComponent: true,

  component: Sidebar,
  defaults: sidebarDefaults,

  schema: z
    .object({
      brand: z.string().trim().min(1, "Give the sidebar a brand name.").max(24),
      logo: logoImage,
      items: listOf(
        z
          .object({
            icon: iconPath,
            label: requiredText(24, "Give this item a name."),
            href,
            badge: z.string().max(6),
            section: z.string().max(20),
          })
          .strict(),
        1,
        12,
        "item",
      ),
      current: z.string().max(24),
      indicator: z.enum(["pill", "bar"]),
      collapsible: z.boolean(),
      startCollapsed: z.boolean(),
      foldSections: z.boolean(),
      showUser: z.boolean(),
      userName: z.string().max(40),
      userEmail: z.string().max(60),
      backgroundColor: hexColor,
      pageColor: hexColor,
      textColor: hexColor,
      mutedColor: hexColor,
      accentColor: hexColor,
      borderColor: hexColor,
      width: z.number().int().min(200).max(320),
      height: z.number().int().min(420).max(800),
      borderRadius: z.number().int().min(0).max(24),
    })
    .strict(),

  controls: [
    { key: "brand", label: "Brand", type: "text", group: "Content" },
    logoControl("Content"),
    {
      key: "items",
      label: "Items",
      type: "list",
      group: "Content",
      itemLabel: "Item",
      min: 1,
      max: 12,
      fields: [
        { key: "icon", label: "Icon", type: "icon" },
        { key: "label", label: "Name", type: "text" },
        { key: "href", label: "Link", type: "text", placeholder: "/inbox" },
        { key: "badge", label: "Badge", type: "text", placeholder: "3", description: "A count or a short word. Empty hides it." },
        { key: "section", label: "Section", type: "text", placeholder: "Workspace", description: "Items next to each other with the same section share a heading." },
      ],
      newItem: { icon: ICONS.star, label: "Favorites", href: "#", badge: "", section: "Workspace" },
      description: "Links start with /, #, https:// or mailto:.",
    },
    { key: "current", label: "Current Page", type: "text", group: "Content", description: "The name of the item that's highlighted. Clicking an item moves it." },
    { key: "showUser", label: "Show Account", type: "boolean", group: "Content" },
    { key: "userName", label: "Name", type: "text", group: "Content", visibleWhen: { key: "showUser", equals: true } },
    { key: "userEmail", label: "Email", type: "text", group: "Content", visibleWhen: { key: "showUser", equals: true } },
    {
      key: "indicator",
      label: "Highlight",
      type: "select",
      group: "Behavior",
      options: [
        { label: "Pill", value: "pill" },
        { label: "Pill with bar", value: "bar" },
      ],
    },
    { key: "collapsible", label: "Can Collapse to Icons", type: "boolean", group: "Behavior" },
    { key: "startCollapsed", label: "Start Collapsed", type: "boolean", group: "Behavior", description: "Shows only icons, with names as tooltips." },
    { key: "foldSections", label: "Fold Sections", type: "boolean", group: "Behavior", description: "Section headings open and close their items." },
    { key: "backgroundColor", label: "Sidebar Color", type: "color", group: "Appearance" },
    { key: "pageColor", label: "Page Color", type: "color", group: "Appearance" },
    { key: "textColor", label: "Text Color", type: "color", group: "Appearance" },
    { key: "mutedColor", label: "Link Color", type: "color", group: "Appearance" },
    { key: "accentColor", label: "Accent", type: "color", group: "Appearance" },
    { key: "borderColor", label: "Border", type: "color", group: "Appearance" },
    { key: "width", label: "Width", type: "slider", group: "Layout & Spacing", min: 200, max: 320, step: 4, unit: "px" },
    { key: "height", label: "Height", type: "slider", group: "Layout & Spacing", min: 420, max: 800, step: 10, unit: "px" },
    { key: "borderRadius", label: "Border Radius", type: "slider", group: "Shape", min: 0, max: 24, step: 1, unit: "px" },
  ],

  contrastPairs: [
    { label: "Current item", foreground: "textColor", background: "backgroundColor" },
    { label: "Links", foreground: "mutedColor", background: "backgroundColor" },
    { label: "Current item icon", foreground: "accentColor", background: "backgroundColor", kind: "graphic" },
    { label: "Page text", foreground: "textColor", background: "pageColor" },
  ],

  brand: {
    backgroundColor: "surface",
    textColor: "text",
    mutedColor: "muted",
    accentColor: "primary",
    borderColor: "border",
    borderRadius: "radius",
  },

  presets: [
    {
      group: "Theme",
      id: "light",
      name: "Light",
      values: { backgroundColor: "#FFFFFF", pageColor: "#FAFAF9", textColor: "#0C0A09", mutedColor: "#57534E", accentColor: "#6D28D9", borderColor: "#E7E5E4" },
    },
    {
      group: "Theme",
      id: "dark",
      name: "Dark",
      values: { backgroundColor: "#0C0A09", pageColor: "#1C1917", textColor: "#FAFAF9", mutedColor: "#A8A29E", accentColor: "#A78BFA", borderColor: "#292524" },
    },
    {
      group: "Theme",
      id: "midnight",
      name: "Midnight",
      values: { backgroundColor: "#0F172A", pageColor: "#020617", textColor: "#F8FAFC", mutedColor: "#94A3B8", accentColor: "#38BDF8", borderColor: "#1E293B" },
    },
    {
      group: "Theme",
      id: "forest",
      name: "Forest",
      values: { backgroundColor: "#F0FDF4", pageColor: "#FFFFFF", textColor: "#052E16", mutedColor: "#166534", accentColor: "#15803D", borderColor: "#BBF7D0" },
    },
    { group: "Shape", id: "rail", name: "Icon rail", values: { startCollapsed: true, collapsible: true } },
    { group: "Shape", id: "full", name: "Full", values: { startCollapsed: false } },
  ],
};
