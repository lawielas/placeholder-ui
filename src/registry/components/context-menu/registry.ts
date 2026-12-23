import { z } from "zod";

import { menuColorControls, menuEntries, menuItemsControl } from "../../shared/menu";
import { hexColor, requiredText } from "../../shared/schema";
import type { ComponentDefinition } from "../../types";

import { ContextMenu, contextMenuDefaults, type ContextMenuConfig } from "./component";

export const contextMenu: ComponentDefinition<ContextMenuConfig> = {
  id: "context-menu",
  name: "Context Menu",
  description: "A right-click menu that also opens with a long-press or Shift+F10, with checkboxes, shortcuts and submenus.",
  category: "overlays",
  tags: ["context menu", "right click", "long press", "menu", "submenu", "overlay", "keyboard", "actions"],
  version: "1.0.0",
  stage: "overlay",

  dependencies: [],
  styling: "tailwind",
  clientComponent: true,

  component: ContextMenu,
  defaults: contextMenuDefaults,

  schema: z
    .object({
      areaText: requiredText(40, "Name the area; it labels it for screen readers."),
      hintText: z.string().max(80),
      items: menuEntries,
      showIcons: z.boolean(),
      areaHeight: z.number().int().min(160).max(480),
      areaColor: hexColor,
      surfaceColor: hexColor,
      textColor: hexColor,
      mutedColor: hexColor,
      accentColor: hexColor,
      dangerColor: hexColor,
      borderColor: hexColor,
      borderRadius: z.number().int().min(0).max(20),
    })
    .strict(),

  controls: [
    { key: "areaText", label: "Area Text", type: "text", group: "Content" },
    { key: "hintText", label: "Hint", type: "text", group: "Content", description: "Empty hides it." },
    menuItemsControl<ContextMenuConfig>("Content"),
    { key: "showIcons", label: "Show Icons", type: "boolean", group: "Content" },
    { key: "areaHeight", label: "Area Height", type: "slider", group: "Layout & Spacing", min: 160, max: 480, step: 8, unit: "px" },
    { key: "areaColor", label: "Area Color", type: "color", group: "Appearance" },
    ...menuColorControls,
    { key: "borderRadius", label: "Border Radius", type: "slider", group: "Shape", min: 0, max: 20, step: 1, unit: "px" },
  ],

  contrastPairs: [
    { label: "Items", foreground: "textColor", background: "surfaceColor" },
    { label: "Shortcuts and headings", foreground: "mutedColor", background: "surfaceColor" },
    { label: "Destructive item", foreground: "dangerColor", background: "surfaceColor" },
    { label: "Area hint", foreground: "mutedColor", background: "areaColor" },
  ],

  brand: {
    surfaceColor: "surface",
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
      values: { areaColor: "#F5F5F4", surfaceColor: "#FFFFFF", textColor: "#1C1917", mutedColor: "#57534E", accentColor: "#C2410C", dangerColor: "#B91C1C", borderColor: "#D6D3D1" },
    },
    {
      group: "Theme",
      id: "dark",
      name: "Dark",
      values: { areaColor: "#0C0A09", surfaceColor: "#1C1917", textColor: "#FAFAF9", mutedColor: "#A8A29E", accentColor: "#FB923C", dangerColor: "#F87171", borderColor: "#44403C" },
    },
    {
      group: "Theme",
      id: "glass",
      name: "Glass",
      values: { areaColor: "#E0E7FF", surfaceColor: "#F8FAFF", textColor: "#1E1B4B", mutedColor: "#4338CA", accentColor: "#4F46E5", dangerColor: "#BE123C", borderColor: "#C7D2FE" },
    },
  ],
};
