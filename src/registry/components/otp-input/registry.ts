import { z } from "zod";

import type { ComponentDefinition } from "../../types";

import { OtpInput, otpInputDefaults, type OtpInputConfig } from "./component";

const hexColor = z.string().regex(/^#[0-9a-fA-F]{6}$/);

export const otpInput: ComponentDefinition<OtpInputConfig> = {
  id: "otp-input",
  name: "OTP Input",
  description: "One-time code boxes that auto-advance, accept a pasted code and celebrate when complete.",
  category: "forms",
  tags: ["otp", "code", "verification", "pin", "2fa", "input", "form", "creative"],
  version: "1.0.0",

  dependencies: [],
  styling: "tailwind",
  clientComponent: true,

  component: OtpInput,
  defaults: otpInputDefaults,

  schema: z
    .object({
      label: z.string().min(1).max(40),
      length: z.number().int().min(4).max(8),
      splitInMiddle: z.boolean(),
      textColor: hexColor,
      labelColor: hexColor,
      backgroundColor: hexColor,
      borderColor: hexColor,
      accentColor: hexColor,
      successColor: hexColor,
      boxSize: z.number().int().min(36).max(64),
      borderRadius: z.number().int().min(0).max(24),
    })
    .strict(),

  controls: [
    { key: "label", label: "Label", type: "text", group: "Content" },
    { key: "length", label: "Digits", type: "slider", group: "Behavior", min: 4, max: 8, step: 1 },
    { key: "splitInMiddle", label: "Split in Middle", type: "boolean", group: "Behavior" },
    { key: "accentColor", label: "Active Color", type: "color", group: "Appearance" },
    { key: "successColor", label: "Complete Color", type: "color", group: "Appearance" },
    { key: "textColor", label: "Digit Color", type: "color", group: "Appearance" },
    { key: "labelColor", label: "Label Color", type: "color", group: "Appearance" },
    { key: "backgroundColor", label: "Box Background", type: "color", group: "Appearance" },
    { key: "borderColor", label: "Border", type: "color", group: "Appearance" },
    { key: "boxSize", label: "Box Size", type: "slider", group: "Shape", min: 36, max: 64, step: 1, unit: "px" },
    { key: "borderRadius", label: "Border Radius", type: "slider", group: "Shape", min: 0, max: 24, step: 1, unit: "px" },
  ],

  contrastPairs: [
    { label: "Digits", foreground: "textColor", background: "backgroundColor" },
  ],

  brand: { textColor: "text", labelColor: "muted", backgroundColor: "surface", borderColor: "border", accentColor: "primary", borderRadius: "radius" },

  presets: [
    { id: "violet", name: "Violet", values: { accentColor: "#7C3AED", successColor: "#15803D" } },
    { id: "pin", name: "4-digit PIN", values: { length: 4, splitInMiddle: false, boxSize: 56 } },
    { id: "round", name: "Round", values: { borderRadius: 24, boxSize: 44 } },
    { group: "Theme", id: "light", name: "Light", values: { backgroundColor: "#FFFFFF", textColor: "#0C0A09", labelColor: "#44403C", borderColor: "#D6D3D1", accentColor: "#7C3AED", successColor: "#15803D" } },
    { group: "Theme", id: "dark", name: "Dark", values: { backgroundColor: "#18181B", textColor: "#FAFAFA", labelColor: "#D4D4D8", borderColor: "#3F3F46", accentColor: "#A78BFA", successColor: "#4ADE80" } },
  ],
};
