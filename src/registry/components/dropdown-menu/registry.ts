import { z } from "zod";

import { menuColorControls, menuEntries, menuItemsControl } from "../../shared/menu";
import { hexColor } from "../../shared/schema";
import type { ComponentDefinition } from "../../types";

import { DropdownMenu, dropdownMenuDefaults, type DropdownMenuConfig } from "./component";

export const dropdownMenu: ComponentDefinition<DropdownMenuConfig> = {
  id: "dropdown-menu",
  name: "Dropdown Menu",
  description: "A menu button with actions, checkboxes, shortcuts and submenus, all usable from the keyboard.",
  category: "overlays",
  tags: ["dropdown", "menu", "menu button", "actions", "submenu", "overlay", "keyboard", "popup"],
  version: "1.0.0",
  stage: "overlay",

  dependencies: [],
  styling: "tailwind",
  clientComponent: true,

  component: DropdownMenu,
  defaults: dropdownMenuDefaults,

  schema: z
    .object({
      triggerLabel: z.string().trim().min(1, "Give the button a label.").max(24),
      items: menuEntries,
      showIcons: z.boolean(),
      align: z.enum(["start", "end"]),
      side: z.enum(["bottom", "top"]),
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
    { key: "triggerLabel", label: "Button Label", type: "text", group: "Content" },
    menuItemsControl<DropdownMenuConfig>("Content"),
    { key: "showIcons", label: "Show Icons", type: "boolean", group: "Content" },
    {
      key: "align",
      label: "Align",
      type: "select",
      group: "Position",
      options: [
        { label: "Start", value: "start" },
        { label: "End", value: "end" },
      ],
    },
    {
      key: "side",
      label: "Opens",
      type: "select",
      group: "Position",
      options: [
        { label: "Below", value: "bottom" },
        { label: "Above", value: "top" },
      ],
    },
    ...menuColorControls,
    { key: "borderRadius", label: "Border Radius", type: "slider", group: "Shape", min: 0, max: 20, step: 1, unit: "px" },
  ],

  contrastPairs: [
    { label: "Items", foreground: "textColor", background: "surfaceColor" },
    { label: "Shortcuts and headings", foreground: "mutedColor", background: "surfaceColor" },
    { label: "Destructive item", foreground: "dangerColor", background: "surfaceColor" },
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
      values: { surfaceColor: "#FFFFFF", textColor: "#1C1917", mutedColor: "#57534E", accentColor: "#6D28D9", dangerColor: "#B91C1C", borderColor: "#E7E5E4" },
    },
    {
      group: "Theme",
      id: "dark",
      name: "Dark",
      values: { surfaceColor: "#1C1917", textColor: "#FAFAF9", mutedColor: "#A8A29E", accentColor: "#A78BFA", dangerColor: "#F87171", borderColor: "#292524" },
    },
    {
      group: "Theme",
      id: "slate",
      name: "Slate",
      values: { surfaceColor: "#F8FAFC", textColor: "#0F172A", mutedColor: "#475569", accentColor: "#0369A1", dangerColor: "#B91C1C", borderColor: "#CBD5E1" },
    },
  ],
};
