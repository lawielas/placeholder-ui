import { z } from "zod";

import { ICONS } from "../../shared/icons";
import { hexColor, href, iconPath, listOf, requiredText } from "../../shared/schema";
import type { ComponentDefinition } from "../../types";

import { Drawer, drawerDefaults, type DrawerConfig } from "./component";

export const drawer: ComponentDefinition<DrawerConfig> = {
  id: "drawer",
  name: "Drawer",
  description: "A sheet that slides in from any edge, traps focus and closes with Escape. From the bottom, you can drag it away.",
  category: "overlays",
  tags: ["drawer", "sheet", "bottom sheet", "side panel", "off-canvas", "modal", "overlay", "mobile menu"],
  version: "1.0.0",
  stage: "overlay",

  dependencies: [],
  styling: "tailwind",
  clientComponent: true,

  component: Drawer,
  defaults: drawerDefaults,

  schema: z
    .object({
      triggerLabel: requiredText(30, "Give the button a label."),
      title: requiredText(40, "A drawer needs a title; it names the drawer."),
      description: z.string().max(120),
      links: listOf(
        z.object({ icon: iconPath, label: requiredText(30, "Name this link."), href }).strict(),
        0,
        10,
        "link",
      ),
      primaryLabel: z.string().max(24),
      secondaryLabel: z.string().max(24),
      side: z.enum(["right", "left", "bottom", "top"]),
      draggable: z.boolean(),
      size: z.number().int().min(240).max(640),
      surfaceColor: hexColor,
      textColor: hexColor,
      mutedColor: hexColor,
      accentColor: hexColor,
      onAccentColor: hexColor,
      borderColor: hexColor,
      backdropOpacity: z.number().int().min(0).max(90),
      backdropBlur: z.number().int().min(0).max(16),
      borderRadius: z.number().int().min(0).max(32),
    })
    .strict(),

  controls: [
    { key: "triggerLabel", label: "Button Label", type: "text", group: "Content" },
    { key: "title", label: "Title", type: "text", group: "Content" },
    { key: "description", label: "Description", type: "text", group: "Content", description: "Empty hides it." },
    {
      key: "links",
      label: "Links",
      type: "list",
      group: "Content",
      itemLabel: "Link",
      min: 0,
      max: 10,
      fields: [
        { key: "icon", label: "Icon", type: "icon" },
        { key: "label", label: "Name", type: "text" },
        { key: "href", label: "Link", type: "text", placeholder: "/inbox" },
      ],
      newItem: { icon: ICONS.star, label: "Favorites", href: "#" },
      description: "Links start with /, #, https:// or mailto:. Pass children to put your own content here instead.",
    },
    { key: "primaryLabel", label: "Primary Button", type: "text", group: "Content", description: "Empty hides it." },
    { key: "secondaryLabel", label: "Secondary Button", type: "text", group: "Content", description: "Empty hides it." },
    {
      key: "side",
      label: "Side",
      type: "select",
      group: "Position",
      options: [
        { label: "Right", value: "right" },
        { label: "Left", value: "left" },
        { label: "Bottom", value: "bottom" },
        { label: "Top", value: "top" },
      ],
    },
    { key: "draggable", label: "Drag to Close", type: "boolean", group: "Position", visibleWhen: { key: "side", equals: "bottom" }, description: "Adds a handle; drag the sheet down to dismiss it." },
    { key: "size", label: "Size", type: "slider", group: "Position", min: 240, max: 640, step: 8, unit: "px", description: "Width from the sides, height from the top or bottom." },
    { key: "surfaceColor", label: "Drawer Color", type: "color", group: "Appearance" },
    { key: "textColor", label: "Text Color", type: "color", group: "Appearance" },
    { key: "mutedColor", label: "Muted Color", type: "color", group: "Appearance" },
    { key: "accentColor", label: "Accent", type: "color", group: "Appearance" },
    { key: "onAccentColor", label: "Button Text Color", type: "color", group: "Appearance" },
    { key: "borderColor", label: "Border", type: "color", group: "Appearance" },
    { key: "backdropOpacity", label: "Backdrop Darkness", type: "slider", group: "Appearance", min: 0, max: 90, step: 5, unit: "%" },
    { key: "backdropBlur", label: "Backdrop Blur", type: "slider", group: "Appearance", min: 0, max: 16, step: 1, unit: "px" },
    { key: "borderRadius", label: "Border Radius", type: "slider", group: "Shape", min: 0, max: 32, step: 1, unit: "px" },
  ],

  contrastPairs: [
    { label: "Title and links", foreground: "textColor", background: "surfaceColor" },
    { label: "Description and icons", foreground: "mutedColor", background: "surfaceColor" },
    { label: "Button text", foreground: "onAccentColor", background: "accentColor" },
  ],

  brand: {
    surfaceColor: "surface",
    textColor: "text",
    mutedColor: "muted",
    accentColor: "primary",
    onAccentColor: "onPrimary",
    borderColor: "border",
    borderRadius: "radius",
  },

  presets: [
    { group: "Side", id: "side-panel", name: "Side panel", values: { side: "right", size: 360 } },
    { group: "Side", id: "bottom-sheet", name: "Bottom sheet", values: { side: "bottom", size: 440, draggable: true } },
    { group: "Side", id: "nav-drawer", name: "Nav drawer", values: { side: "left", size: 300 } },
    {
      group: "Theme",
      id: "light",
      name: "Light",
      values: { surfaceColor: "#FFFFFF", textColor: "#18181B", mutedColor: "#52525B", accentColor: "#4F46E5", onAccentColor: "#FFFFFF", borderColor: "#E4E4E7" },
    },
    {
      group: "Theme",
      id: "dark",
      name: "Dark",
      values: { surfaceColor: "#18181B", textColor: "#FAFAFA", mutedColor: "#A1A1AA", accentColor: "#818CF8", onAccentColor: "#18181B", borderColor: "#27272A" },
    },
  ],
};
