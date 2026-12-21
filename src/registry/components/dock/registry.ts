import { z } from "zod";

import { ICONS } from "../../shared/icons";
import { hexColor, iconPath, listOf, requiredText } from "../../shared/schema";
import type { ComponentDefinition } from "../../types";

import { Dock, dockDefaults, type DockConfig } from "./component";

export const dock: ComponentDefinition<DockConfig> = {
  id: "dock",
  name: "Dock",
  description:
    "An app dock whose icons magnify as your pointer or finger glides over them.",
  category: "navigation",
  tags: ["dock", "navigation", "macos", "magnify", "icons", "menu", "creative"],
  version: "1.0.0",

  dependencies: [],
  styling: "tailwind",
  clientComponent: true,

  component: Dock,
  defaults: dockDefaults,

  schema: z
    .object({
      items: listOf(z.object({ label: requiredText(24), icon: iconPath }).strict(), 2, 8, "item"),
      baseSize: z.number().int().min(32).max(64),
      magnification: z.number().int().min(100).max(220),
      reach: z.number().int().min(60).max(300),
      backgroundColor: hexColor,
      iconBackground: hexColor,
      iconColor: hexColor,
      labelBackground: hexColor,
      labelColor: hexColor,
      borderRadius: z.number().int().min(8).max(32),
    })
    .strict(),

  controls: [
    {
      key: "items",
      label: "Items",
      type: "list",
      group: "Content",
      itemLabel: "Item",
      min: 2,
      max: 8,
      fields: [
        { key: "label", label: "Label", type: "text" },
        { key: "icon", label: "Icon", type: "icon" },
      ],
      newItem: { label: "Favorites", icon: ICONS.star },
      description: "In your app, pass links with real hrefs.",
    },
    {
      key: "magnification",
      label: "Magnification",
      type: "slider",
      group: "Behavior",
      min: 100,
      max: 220,
      step: 5,
      unit: "%",
      description: "100% turns magnification off.",
    },
    {
      key: "reach",
      label: "Reach",
      type: "slider",
      group: "Behavior",
      min: 60,
      max: 300,
      step: 10,
      unit: "px",
      description: "How far from the pointer icons start to grow.",
    },
    {
      key: "baseSize",
      label: "Icon Size",
      type: "slider",
      group: "Shape",
      min: 32,
      max: 64,
      step: 1,
      unit: "px",
    },
    {
      key: "borderRadius",
      label: "Border Radius",
      type: "slider",
      group: "Shape",
      min: 8,
      max: 32,
      step: 1,
      unit: "px",
    },
    {
      key: "backgroundColor",
      label: "Dock Color",
      type: "color",
      group: "Appearance",
    },
    {
      key: "iconBackground",
      label: "Icon Background",
      type: "color",
      group: "Appearance",
    },
    {
      key: "iconColor",
      label: "Icon Color",
      type: "color",
      group: "Appearance",
    },
    {
      key: "labelBackground",
      label: "Label Background",
      type: "color",
      group: "Appearance",
    },
    {
      key: "labelColor",
      label: "Label Text",
      type: "color",
      group: "Appearance",
    },
  ],

  contrastPairs: [
    {
      label: "Icons",
      foreground: "iconColor",
      background: "iconBackground",
      kind: "graphic",
    },
    {
      label: "Labels",
      foreground: "labelColor",
      background: "labelBackground",
    },
  ],

  brand: { backgroundColor: "surface", borderRadius: "radius" },

  presets: [
    {
      group: "Theme",
      id: "light",
      name: "Light",
      values: {
        backgroundColor: "#FFFFFF",
        iconBackground: "#F5F5F4",
        iconColor: "#292524",
        labelBackground: "#1C1917",
        labelColor: "#FAFAF9",
      },
    },
    {
      group: "Theme",
      id: "dark",
      name: "Dark",
      values: {
        backgroundColor: "#18181B",
        iconBackground: "#27272A",
        iconColor: "#E4E4E7",
        labelBackground: "#FAFAFA",
        labelColor: "#18181B",
      },
    },
    {
      id: "violet",
      name: "Violet",
      values: {
        iconBackground: "#EDE9FE",
        iconColor: "#5B21B6",
        labelBackground: "#5B21B6",
        labelColor: "#FFFFFF",
      },
    },
    { id: "big", name: "Big zoom", values: { magnification: 210, reach: 200 } },
  ],
};
