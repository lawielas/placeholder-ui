import { z } from "zod";

import type { ComponentDefinition } from "../../types";

import { CopyButton, copyButtonDefaults, type CopyButtonConfig } from "./component";

const hexColor = z.string().regex(/^#[0-9a-fA-F]{6}$/);

export const copyButton: ComponentDefinition<CopyButtonConfig> = {
  id: "copy-button",
  name: "Copy Button",
  description: "Copies text in one click; the icon turns into a check.",
  category: "buttons",
  tags: ["button", "copy", "clipboard", "snippet", "code", "share", "feedback"],
  version: "1.0.0",

  dependencies: [],
  styling: "tailwind",
  clientComponent: true,

  component: CopyButton,
  defaults: copyButtonDefaults,

  schema: z
    .object({
      text: z.string().min(1, "Write the text to copy.").max(500),
      label: z.string().trim().min(1, "The button needs a label.").max(24),
      copiedLabel: z.string().trim().min(1, "Write what the button says after copying.").max(24),
      showText: z.boolean(),
      resetAfter: z.number().int().min(1000).max(6000),
      backgroundColor: hexColor,
      textColor: hexColor,
      borderColor: hexColor,
      successColor: hexColor,
      borderRadius: z.number().int().min(0).max(24),
      fontSize: z.number().int().min(12).max(18),
    })
    .strict(),

  controls: [
    { key: "text", label: "Text to Copy", type: "text", group: "Content" },
    { key: "showText", label: "Show the Text", type: "boolean", group: "Content", description: "Show the text beside the button, like a code snippet." },
    { key: "label", label: "Button Text", type: "text", group: "Content" },
    { key: "copiedLabel", label: "Copied Text", type: "text", group: "Content" },
    { key: "resetAfter", label: "Reset After", type: "slider", group: "Behavior", min: 1000, max: 6000, step: 250, unit: "ms" },
    { key: "backgroundColor", label: "Background", type: "color", group: "Appearance" },
    { key: "textColor", label: "Text Color", type: "color", group: "Appearance" },
    { key: "borderColor", label: "Border", type: "color", group: "Appearance" },
    { key: "successColor", label: "Copied Color", type: "color", group: "Appearance" },
    { key: "borderRadius", label: "Border Radius", type: "slider", group: "Shape", min: 0, max: 24, step: 1, unit: "px" },
    { key: "fontSize", label: "Font Size", type: "slider", group: "Typography", min: 12, max: 18, step: 1, unit: "px" },
  ],

  contrastPairs: [
    { label: "Text", foreground: "textColor", background: "backgroundColor" },
    { label: "Copied text", foreground: "successColor", background: "backgroundColor" },
  ],

  brand: { backgroundColor: "surface", textColor: "text", borderColor: "border", borderRadius: "radius" },

  presets: [
    { id: "snippet", name: "Snippet", values: { showText: true, text: "https://placeholderui.dev", backgroundColor: "#FFFFFF", textColor: "#0C0A09" } },
    { group: "Theme", id: "light", name: "Light", values: { backgroundColor: "#FFFFFF", textColor: "#0C0A09", borderColor: "#D6D3D1", successColor: "#047857" } },
    { group: "Theme", id: "dark", name: "Dark", values: { backgroundColor: "#1C1917", textColor: "#FAFAF9", borderColor: "#44403C", successColor: "#6EE7B7" } },
    { id: "button", name: "Button only", values: { showText: false, label: "Copy link", copiedLabel: "Link copied" } },
  ],
};
