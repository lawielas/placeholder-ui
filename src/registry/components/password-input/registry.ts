import { z } from "zod";

import type { ComponentDefinition } from "../../types";

import { PasswordInput, passwordInputDefaults, type PasswordInputConfig } from "./component";

const hexColor = z.string().regex(/^#[0-9a-fA-F]{6}$/);

export const passwordInput: ComponentDefinition<PasswordInputConfig> = {
  id: "password-input",
  name: "Password Input",
  description: "A password field with a live strength meter, rule checklist and show toggle.",
  category: "forms",
  tags: ["password", "input", "form", "strength", "signup", "creative"],
  version: "1.0.0",

  dependencies: [],
  styling: "tailwind",
  clientComponent: true,

  component: PasswordInput,
  defaults: passwordInputDefaults,

  schema: z
    .object({
      label: z.string().min(1).max(40),
      minLength: z.number().int().min(6).max(24),
      showToggle: z.boolean(),
      showMeter: z.boolean(),
      showRules: z.boolean(),
      textColor: hexColor,
      labelColor: hexColor,
      backgroundColor: hexColor,
      borderColor: hexColor,
      accentColor: hexColor,
      weakColor: hexColor,
      fairColor: hexColor,
      strongColor: hexColor,
      borderRadius: z.number().int().min(0).max(24),
      width: z.number().int().min(240).max(480),
    })
    .strict(),

  controls: [
    { key: "label", label: "Label", type: "text", group: "Content" },
    { key: "minLength", label: "Minimum Length", type: "slider", group: "Behavior", min: 6, max: 24, step: 1 },
    { key: "showToggle", label: "Show/Hide Toggle", type: "boolean", group: "Behavior" },
    { key: "showMeter", label: "Strength Meter", type: "boolean", group: "Behavior" },
    { key: "showRules", label: "Rule Checklist", type: "boolean", group: "Behavior" },
    { key: "accentColor", label: "Focus Color", type: "color", group: "Appearance" },
    { key: "weakColor", label: "Weak", type: "color", group: "Appearance" },
    { key: "fairColor", label: "Fair", type: "color", group: "Appearance" },
    { key: "strongColor", label: "Strong", type: "color", group: "Appearance" },
    { key: "textColor", label: "Text Color", type: "color", group: "Appearance" },
    { key: "labelColor", label: "Label Color", type: "color", group: "Appearance" },
    { key: "backgroundColor", label: "Background", type: "color", group: "Appearance" },
    { key: "borderColor", label: "Border", type: "color", group: "Appearance" },
    { key: "borderRadius", label: "Border Radius", type: "slider", group: "Shape", min: 0, max: 24, step: 1, unit: "px" },
    { key: "width", label: "Max Width", type: "slider", group: "Layout & Spacing", min: 240, max: 480, step: 10, unit: "px" },
  ],

  contrastPairs: [
    { label: "Input text", foreground: "textColor", background: "backgroundColor" },
    { label: "Label and rules", foreground: "labelColor", background: "backgroundColor" },
    { label: "Weak message", foreground: "weakColor", background: "backgroundColor" },
    { label: "Fair message", foreground: "fairColor", background: "backgroundColor" },
    { label: "Strong message", foreground: "strongColor", background: "backgroundColor" },
  ],

  brand: { textColor: "text", labelColor: "muted", backgroundColor: "surface", borderColor: "border", accentColor: "primary", borderRadius: "radius" },

  presets: [
    { id: "violet", name: "Violet", values: { accentColor: "#7C3AED" } },
    { id: "minimal", name: "Minimal", values: { showRules: false, borderRadius: 6 } },
    { id: "strict", name: "Strict", values: { minLength: 12 } },
    { group: "Theme", id: "light", name: "Light", values: { backgroundColor: "#FFFFFF", textColor: "#0C0A09", labelColor: "#44403C", borderColor: "#D6D3D1", weakColor: "#DC2626", fairColor: "#B45309", strongColor: "#15803D", accentColor: "#7C3AED" } },
    { group: "Theme", id: "dark", name: "Dark", values: { backgroundColor: "#18181B", textColor: "#FAFAFA", labelColor: "#D4D4D8", borderColor: "#3F3F46", weakColor: "#F87171", fairColor: "#FBBF24", strongColor: "#4ADE80", accentColor: "#A78BFA" } },
  ],
};
