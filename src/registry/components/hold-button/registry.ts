import { z } from "zod";

import type { ComponentDefinition } from "../../types";

import { HoldButton, holdButtonDefaults, type HoldButtonConfig } from "./component";

const hexColor = z.string().regex(/^#[0-9a-fA-F]{6}$/);

export const holdButton: ComponentDefinition<HoldButtonConfig> = {
  id: "hold-button",
  name: "Hold Button",
  description: "Press and hold to confirm. A fill sweeps across and rewinds if you let go early.",
  category: "buttons",
  tags: ["button", "hold", "long press", "confirm", "delete", "destructive", "progress", "creative"],
  version: "1.0.0",

  dependencies: [],
  styling: "tailwind",
  clientComponent: true,

  component: HoldButton,
  defaults: holdButtonDefaults,

  schema: z
    .object({
      label: z.string().trim().min(1, "The button needs a label.").max(40),
      armedLabel: z.string().trim().min(1, "Write what the second press does.").max(40),
      doneLabel: z.string().trim().min(1, "Write what happened.").max(40),
      duration: z.number().int().min(500).max(4000),
      resetAfter: z.number().int().min(1000).max(6000),
      tapToConfirm: z.boolean(),
      showIcon: z.boolean(),
      backgroundColor: hexColor,
      fillColor: hexColor,
      textColor: hexColor,
      borderRadius: z.number().int().min(0).max(32),
      paddingX: z.number().int().min(12).max(48),
      paddingY: z.number().int().min(6).max(24),
      fontSize: z.number().int().min(12).max(22),
    })
    .strict(),

  controls: [
    { key: "label", label: "Button Text", type: "text", group: "Content" },
    { key: "armedLabel", label: "Second-Press Text", type: "text", group: "Content", description: "Shown after a quick tap, while it waits 3 seconds for a second press." },
    { key: "doneLabel", label: "Done Text", type: "text", group: "Content" },
    { key: "showIcon", label: "Icon", type: "boolean", group: "Content" },
    { key: "duration", label: "Hold Time", type: "slider", group: "Behavior", min: 500, max: 4000, step: 100, unit: "ms" },
    { key: "resetAfter", label: "Reset After", type: "slider", group: "Behavior", min: 1000, max: 6000, step: 250, unit: "ms" },
    {
      key: "tapToConfirm",
      label: "Tap Twice Alternative",
      type: "boolean",
      group: "Behavior",
      description: "Recommended: lets people who can't hold, and screen reader users, confirm with two presses.",
    },
    { key: "backgroundColor", label: "Background", type: "color", group: "Appearance" },
    { key: "fillColor", label: "Fill Color", type: "color", group: "Appearance" },
    { key: "textColor", label: "Text Color", type: "color", group: "Appearance" },
    { key: "borderRadius", label: "Border Radius", type: "slider", group: "Shape", min: 0, max: 32, step: 1, unit: "px" },
    { key: "paddingX", label: "Horizontal Padding", type: "slider", group: "Layout & Spacing", min: 12, max: 48, step: 1, unit: "px" },
    { key: "paddingY", label: "Vertical Padding", type: "slider", group: "Layout & Spacing", min: 6, max: 24, step: 1, unit: "px" },
    { key: "fontSize", label: "Font Size", type: "slider", group: "Typography", min: 12, max: 22, step: 1, unit: "px" },
  ],

  contrastPairs: [
    { label: "Text on button", foreground: "textColor", background: "backgroundColor" },
    { label: "Text on fill", foreground: "textColor", background: "fillColor" },
  ],

  brand: { backgroundColor: "primary", textColor: "onPrimary", borderRadius: "radius" },

  presets: [
    { id: "delete", name: "Delete", values: { label: "Hold to delete", armedLabel: "Press again to delete", doneLabel: "Deleted", backgroundColor: "#DC2626", fillColor: "#7F1D1D" } },
    { id: "publish", name: "Publish", values: { label: "Hold to publish", armedLabel: "Press again to publish", doneLabel: "Published", backgroundColor: "#4F46E5", fillColor: "#312E81", duration: 1200 } },
    { id: "ink", name: "Ink", values: { label: "Hold to confirm", armedLabel: "Press again to confirm", doneLabel: "Confirmed", backgroundColor: "#0C0A09", fillColor: "#57534E", borderRadius: 24 } },
    { id: "careful", name: "Extra careful", values: { duration: 3000, label: "Hold to erase everything", armedLabel: "Press again to erase", doneLabel: "Erased" } },
  ],
};
