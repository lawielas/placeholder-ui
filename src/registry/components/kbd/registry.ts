import { z } from "zod";

import type { ComponentDefinition } from "../../types";

import { Kbd, kbdDefaults, type KbdConfig } from "./component";

const hexColor = z.string().regex(/^#[0-9a-fA-F]{6}$/);

export const kbd: ComponentDefinition<KbdConfig> = {
  id: "kbd",
  name: "Kbd",
  description: "Keyboard keys for shortcuts that press down when you press them.",
  category: "elements",
  tags: ["kbd", "keyboard", "shortcut", "key", "hotkey", "keycap", "element"],
  version: "1.0.0",

  dependencies: [],
  styling: "tailwind",
  clientComponent: true,

  component: Kbd,
  defaults: kbdDefaults,

  schema: z
    .object({
      keys: z
        .string()
        .trim()
        .min(1, "Write at least one key.")
        .max(40)
        .refine((value) => value.split(/\s*\+\s*|\s+/).filter(Boolean).length <= 5, "Use up to 5 keys."),
      separator: z.enum(["plus", "space"]),
      variant: z.enum(["cap", "flat"]),
      size: z.enum(["sm", "md", "lg"]),
      pressOnKeydown: z.boolean(),
      backgroundColor: hexColor,
      textColor: hexColor,
      borderColor: hexColor,
    })
    .strict(),

  controls: [
    {
      key: "keys",
      label: "Keys",
      type: "text",
      group: "Content",
      description: "Separated by spaces or +, e.g. “⌘ K”, “Ctrl + Shift + P”, “Esc”. Symbols like ⌘ ⇧ ⌥ ↵ are read by name.",
    },
    {
      key: "separator",
      label: "Between Keys",
      type: "select",
      group: "Content",
      options: [
        { label: "Space", value: "space" },
        { label: "Plus sign", value: "plus" },
      ],
    },
    { key: "pressOnKeydown", label: "Press with Keyboard", type: "boolean", group: "Behavior", description: "Keys press down while you hold them." },
    {
      key: "variant",
      label: "Style",
      type: "select",
      group: "Appearance",
      options: [
        { label: "Key cap", value: "cap" },
        { label: "Flat", value: "flat" },
      ],
    },
    { key: "backgroundColor", label: "Key Color", type: "color", group: "Appearance" },
    { key: "textColor", label: "Text Color", type: "color", group: "Appearance" },
    { key: "borderColor", label: "Border", type: "color", group: "Appearance" },
    {
      key: "size",
      label: "Size",
      type: "select",
      group: "Layout & Spacing",
      options: [
        { label: "Small", value: "sm" },
        { label: "Medium", value: "md" },
        { label: "Large", value: "lg" },
      ],
    },
  ],

  contrastPairs: [{ label: "Key text", foreground: "textColor", background: "backgroundColor" }],

  brand: { backgroundColor: "surface", textColor: "text", borderColor: "border" },

  presets: [
    { id: "mac", name: "Mac", values: { keys: "⌘ K", separator: "space", variant: "cap" } },
    { id: "windows", name: "Windows", values: { keys: "Ctrl + Shift + P", separator: "plus", variant: "cap" } },
    { group: "Theme", id: "light", name: "Light", values: { backgroundColor: "#FFFFFF", textColor: "#1C1917", borderColor: "#D6D3D1" } },
    { group: "Theme", id: "dark", name: "Dark", values: { backgroundColor: "#292524", textColor: "#FAFAF9", borderColor: "#57534E" } },
    { id: "flat", name: "Flat", values: { variant: "flat", keys: "Esc", size: "lg" } },
  ],
};
