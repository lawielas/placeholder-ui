import { z } from "zod";

import type { ComponentConfig, ComponentControl } from "../types";

import { ICONS } from "./icons";
import { iconPath, listOf } from "./schema";

/** Menu rows, shared by the dropdown and context menus. */
export const menuEntries = listOf(
  z
    .object({
      label: z.string().max(30),
      icon: iconPath,
      shortcut: z.string().max(8),
      kind: z.enum(["action", "checkbox", "danger", "heading", "separator"]),
      checked: z.boolean(),
      submenu: listOf(z.string().trim().min(1, "Name this submenu item.").max(30), 0, 8, "submenu item"),
    })
    .strict()
    .refine((entry) => entry.kind === "separator" || entry.label.trim() !== "", {
      message: "Give this item a name.",
      path: ["label"],
    }),
  1,
  16,
  "item",
);

/** The studio control for menu rows. */
export function menuItemsControl<T extends ComponentConfig>(group = "Content"): ComponentControl<T> {
  return {
    key: "items",
    label: "Items",
    type: "list",
    group,
    itemLabel: "Item",
    min: 1,
    max: 16,
    fields: [
      {
        key: "kind",
        label: "Kind",
        type: "select",
        options: [
          { label: "Action", value: "action" },
          { label: "Checkbox", value: "checkbox" },
          { label: "Destructive", value: "danger" },
          { label: "Heading", value: "heading" },
          { label: "Separator", value: "separator" },
        ],
      },
      { key: "label", label: "Label", type: "text" },
      { key: "icon", label: "Icon", type: "icon", description: "Shown for actions when Show Icons is on." },
      { key: "shortcut", label: "Shortcut", type: "text", placeholder: "⌘D", description: "Shown only; wire the real shortcut in your app." },
      { key: "checked", label: "Checked", type: "boolean", description: "Starting state of a checkbox item." },
      { key: "submenu", label: "Submenu", type: "strings", itemLabel: "Submenu item", max: 8 },
    ],
    newItem: { label: "Share", icon: ICONS.upload, shortcut: "", kind: "action", checked: false, submenu: [] },
  } as unknown as ComponentControl<T>;
}

/** Menu colors and their checks, shared by both menus. */
export const menuColorControls = [
  { key: "surfaceColor", label: "Menu Color", type: "color", group: "Appearance" },
  { key: "textColor", label: "Text Color", type: "color", group: "Appearance" },
  { key: "mutedColor", label: "Muted Color", type: "color", group: "Appearance" },
  { key: "accentColor", label: "Highlight", type: "color", group: "Appearance" },
  { key: "dangerColor", label: "Destructive Color", type: "color", group: "Appearance" },
  { key: "borderColor", label: "Border", type: "color", group: "Appearance" },
] as const;
