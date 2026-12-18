import { z } from "zod";

import type { ComponentDefinition } from "../../types";

import { NeonButton, neonButtonDefaults, type NeonButtonConfig } from "./component";

const hexColor = z.string().regex(/^#[0-9a-fA-F]{6}$/);

export const neonButton: ComponentDefinition<NeonButtonConfig> = {
  id: "neon-button",
  name: "Neon Button",
  description: "A glowing neon tube that brightens on hover and focus. Pure CSS.",
  category: "buttons",
  tags: ["button", "neon", "glow", "cyberpunk", "dark", "creative"],
  version: "1.0.0",

  dependencies: [],
  styling: "tailwind",
  clientComponent: false,

  component: NeonButton,
  defaults: neonButtonDefaults,

  schema: z
    .object({
      label: z.string().max(40),
      neonColor: hexColor,
      backgroundColor: hexColor,
      textColor: hexColor,
      glow: z.number().int().min(4).max(40),
      borderWidth: z.number().int().min(1).max(4),
      borderRadius: z.number().int().min(0).max(32),
      paddingX: z.number().int().min(12).max(64),
      paddingY: z.number().int().min(6).max(32),
      fontSize: z.number().int().min(12).max(24),
      uppercase: z.boolean(),
    })
    .strict(),

  controls: [
    { key: "label", label: "Button Text", type: "text", group: "Content" },
    { key: "uppercase", label: "Uppercase", type: "boolean", group: "Typography" },
    { key: "neonColor", label: "Neon Color", type: "color", group: "Neon" },
    { key: "glow", label: "Glow", type: "slider", group: "Neon", min: 4, max: 40, step: 1, unit: "px" },
    { key: "borderWidth", label: "Tube Width", type: "slider", group: "Neon", min: 1, max: 4, step: 1, unit: "px" },
    { key: "backgroundColor", label: "Background", type: "color", group: "Appearance" },
    { key: "textColor", label: "Text Color", type: "color", group: "Appearance" },
    { key: "borderRadius", label: "Border Radius", type: "slider", group: "Shape", min: 0, max: 32, step: 1, unit: "px" },
    { key: "paddingX", label: "Horizontal Padding", type: "slider", group: "Layout & Spacing", min: 12, max: 64, step: 1, unit: "px" },
    { key: "paddingY", label: "Vertical Padding", type: "slider", group: "Layout & Spacing", min: 6, max: 32, step: 1, unit: "px" },
    { key: "fontSize", label: "Font Size", type: "slider", group: "Typography", min: 12, max: 24, step: 1, unit: "px" },
  ],

  contrastPairs: [
    { label: "Text on button", foreground: "textColor", background: "backgroundColor" },
    { label: "Neon tube on background", foreground: "neonColor", background: "backgroundColor", kind: "graphic" },
  ],

  brand: { borderRadius: "radius" },

  presets: [
    { id: "cyan", name: "Cyan", values: { neonColor: "#22D3EE", textColor: "#CFFAFE", backgroundColor: "#020617" } },
    { id: "pink", name: "Hot pink", values: { neonColor: "#F472B6", textColor: "#FCE7F3", backgroundColor: "#1A0510" } },
    { id: "lime", name: "Lime", values: { neonColor: "#A3E635", textColor: "#ECFCCB", backgroundColor: "#0A1204" } },
    { id: "intense", name: "Intense", values: { glow: 32, borderWidth: 3 } },
  ],
};
