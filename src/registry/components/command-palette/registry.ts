import { z } from "zod";

import type { ComponentDefinition } from "../../types";

import { CommandPalette, commandPaletteDefaults, type CommandPaletteConfig } from "./component";

const hexColor = z.string().regex(/^#[0-9a-fA-F]{6}$/);

export const commandPalette: ComponentDefinition<CommandPaletteConfig> = {
  id: "command-palette",
  name: "Command Palette",
  description: "A Cmd+K / Ctrl+K search launcher with grouped results and full keyboard control.",
  category: "navigation",
  tags: ["command palette", "cmdk", "search", "launcher", "spotlight", "keyboard", "shortcut", "dialog", "combobox"],
  version: "1.0.0",

  dependencies: [],
  styling: "tailwind",
  clientComponent: true,

  component: CommandPalette,
  defaults: commandPaletteDefaults,

  schema: z
    .object({
      triggerLabel: z.string().trim().min(1, "The button needs a label.").max(40),
      placeholder: z.string().max(60),
      commands: z
        .string()
        .max(3000)
        .refine((value) => {
          const lines = value.split("\n").filter((line) => line.trim());
          return lines.length >= 1 && lines.length <= 40 && lines.every((line) => line.trim().length <= 80);
        }, 'Write 1 to 40 commands, one per line, optionally as "Group: Label".'),
      emptyText: z.string().trim().min(1).max(60),
      shortcut: z.boolean(),
      backgroundColor: hexColor,
      textColor: hexColor,
      mutedColor: hexColor,
      activeColor: hexColor,
      activeTextColor: hexColor,
      borderRadius: z.number().int().min(0).max(28),
    })
    .strict(),

  controls: [
    { key: "triggerLabel", label: "Button Text", type: "text", group: "Content" },
    { key: "placeholder", label: "Search Placeholder", type: "text", group: "Content" },
    { key: "commands", label: "Commands", type: "text", multiline: true, group: "Content", description: 'One per line, grouped with "Group: Label".' },
    { key: "emptyText", label: "No Results Text", type: "text", group: "Content" },
    { key: "shortcut", label: "⌘K / Ctrl K Shortcut", type: "boolean", group: "Behavior" },
    { key: "backgroundColor", label: "Background", type: "color", group: "Appearance" },
    { key: "textColor", label: "Text Color", type: "color", group: "Appearance" },
    { key: "mutedColor", label: "Muted Text", type: "color", group: "Appearance" },
    { key: "activeColor", label: "Highlight", type: "color", group: "Appearance" },
    { key: "activeTextColor", label: "Highlight Text", type: "color", group: "Appearance" },
    { key: "borderRadius", label: "Border Radius", type: "slider", group: "Shape", min: 0, max: 28, step: 1, unit: "px" },
  ],

  contrastPairs: [
    { label: "Commands", foreground: "textColor", background: "backgroundColor" },
    { label: "Group labels", foreground: "mutedColor", background: "backgroundColor" },
    { label: "Highlighted command", foreground: "activeTextColor", background: "activeColor" },
  ],

  brand: { backgroundColor: "surface", textColor: "text", mutedColor: "muted", borderRadius: "radius" },

  presets: [
    { id: "violet", name: "Violet", values: { activeColor: "#EDE9FE", activeTextColor: "#4C1D95" } },
    { group: "Theme", id: "light", name: "Light", values: { backgroundColor: "#FFFFFF", textColor: "#1C1917", mutedColor: "#57534E", activeColor: "#EDE9FE", activeTextColor: "#4C1D95" } },
    { group: "Theme", id: "dark", name: "Dark", values: { backgroundColor: "#1C1917", textColor: "#FAFAF9", mutedColor: "#A8A29E", activeColor: "#44403C", activeTextColor: "#FFFFFF" } },
    { id: "ocean", name: "Ocean", values: { activeColor: "#E0F2FE", activeTextColor: "#075985", borderRadius: 12 } },
  ],
};
