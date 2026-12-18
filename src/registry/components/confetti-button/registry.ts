import { z } from "zod";

import type { ComponentDefinition } from "../../types";

import { ConfettiButton, confettiButtonDefaults, type ConfettiButtonConfig } from "./component";

const hexColor = z.string().regex(/^#[0-9a-fA-F]{6}$/);

export const confettiButton: ComponentDefinition<ConfettiButtonConfig> = {
  id: "confetti-button",
  name: "Confetti Button",
  description: "A button that bursts into confetti when you click it.",
  category: "buttons",
  tags: ["button", "confetti", "celebrate", "success", "particles", "animated", "creative"],
  version: "1.0.0",

  dependencies: [],
  styling: "tailwind",
  clientComponent: true,

  component: ConfettiButton,
  defaults: confettiButtonDefaults,

  schema: z
    .object({
      label: z.string().max(40),
      backgroundColor: hexColor,
      textColor: hexColor,
      colorA: hexColor,
      colorB: hexColor,
      colorC: hexColor,
      particleCount: z.number().int().min(8).max(80),
      spread: z.number().int().min(30).max(360),
      distance: z.number().int().min(40).max(220),
      duration: z.number().int().min(500).max(2500),
      borderRadius: z.number().int().min(0).max(999),
      paddingX: z.number().int().min(12).max(64),
      paddingY: z.number().int().min(6).max(32),
      fontSize: z.number().int().min(12).max(24),
    })
    .strict(),

  controls: [
    { key: "label", label: "Button Text", type: "text", group: "Content" },
    { key: "colorA", label: "Confetti 1", type: "color", group: "Confetti" },
    { key: "colorB", label: "Confetti 2", type: "color", group: "Confetti" },
    { key: "colorC", label: "Confetti 3", type: "color", group: "Confetti" },
    { key: "particleCount", label: "Pieces", type: "slider", group: "Confetti", min: 8, max: 80, step: 1 },
    { key: "spread", label: "Spread", type: "slider", group: "Confetti", min: 30, max: 360, step: 5, unit: "°", description: "360° bursts all around; lower aims upward." },
    { key: "distance", label: "Distance", type: "slider", group: "Confetti", min: 40, max: 220, step: 5, unit: "px" },
    { key: "duration", label: "Duration", type: "slider", group: "Confetti", min: 500, max: 2500, step: 50, unit: "ms" },
    { key: "backgroundColor", label: "Background", type: "color", group: "Appearance" },
    { key: "textColor", label: "Text Color", type: "color", group: "Appearance" },
    { key: "borderRadius", label: "Border Radius", type: "number", group: "Shape", min: 0, max: 999, step: 1, unit: "px", description: "999 makes a pill." },
    { key: "paddingX", label: "Horizontal Padding", type: "slider", group: "Layout & Spacing", min: 12, max: 64, step: 1, unit: "px" },
    { key: "paddingY", label: "Vertical Padding", type: "slider", group: "Layout & Spacing", min: 6, max: 32, step: 1, unit: "px" },
    { key: "fontSize", label: "Font Size", type: "slider", group: "Typography", min: 12, max: 24, step: 1, unit: "px" },
  ],

  contrastPairs: [{ label: "Text on button", foreground: "textColor", background: "backgroundColor" }],

  brand: { backgroundColor: "primary", textColor: "onPrimary" },

  presets: [
    { id: "party", name: "Party", values: { colorA: "#F43F5E", colorB: "#FACC15", colorC: "#22D3EE" } },
    { id: "gold", name: "Gold", values: { colorA: "#F59E0B", colorB: "#FDE68A", colorC: "#B45309", backgroundColor: "#422006", textColor: "#FEF3C7" } },
    { id: "fountain", name: "Fountain", values: { spread: 90, distance: 180, particleCount: 50 } },
    { id: "violet", name: "Violet", values: { backgroundColor: "#6D28D9", colorA: "#C4B5FD", colorB: "#F0ABFC", colorC: "#FFFFFF" } },
  ],
};
