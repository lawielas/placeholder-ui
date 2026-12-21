import { z } from "zod";

import { hexColor, listOf, requiredText } from "../../shared/schema";
import type { ComponentDefinition } from "../../types";

import { Stepper, stepperDefaults, type StepperConfig } from "./component";

export const stepper: ComponentDefinition<StepperConfig> = {
  id: "stepper",
  name: "Stepper",
  description: "Multi-step progress with checkmarks and a connector that fills as you advance.",
  category: "navigation",
  tags: ["stepper", "steps", "wizard", "progress", "checkout", "onboarding", "creative"],
  version: "1.0.0",

  dependencies: [],
  styling: "tailwind",
  clientComponent: true,

  component: Stepper,
  defaults: stepperDefaults,

  schema: z
    .object({
      steps: listOf(requiredText(40), 2, 7, "step"),
      currentStep: z.number().int().min(0).max(6),
      orientation: z.enum(["horizontal", "vertical"]),
      showControls: z.boolean(),
      activeColor: hexColor,
      activeTextColor: hexColor,
      inactiveColor: hexColor,
      labelColor: hexColor,
      size: z.number().int().min(24).max(52),
    })
    .strict(),

  controls: [
    { key: "steps", label: "Steps", type: "list", group: "Content", itemLabel: "Step", min: 2, max: 7, newItem: "New step" },
    { key: "currentStep", label: "Current Step", type: "slider", group: "Behavior", min: 0, max: 6, step: 1, description: "0 is the first step." },
    { key: "showControls", label: "Back/Next Buttons", type: "boolean", group: "Behavior" },
    {
      key: "orientation",
      label: "Orientation",
      type: "select",
      group: "Layout & Spacing",
      options: [
        { label: "Horizontal", value: "horizontal" },
        { label: "Vertical", value: "vertical" },
      ],
    },
    { key: "activeColor", label: "Active Color", type: "color", group: "Appearance" },
    { key: "activeTextColor", label: "Check & Button Text", type: "color", group: "Appearance" },
    { key: "inactiveColor", label: "Inactive Color", type: "color", group: "Appearance" },
    { key: "labelColor", label: "Label Color", type: "color", group: "Appearance" },
    { key: "size", label: "Step Size", type: "slider", group: "Shape", min: 24, max: 52, step: 1, unit: "px" },
  ],

  contrastPairs: [
    { label: "Check on completed step", foreground: "activeTextColor", background: "activeColor", kind: "graphic" },
    { label: "Next button text", foreground: "activeTextColor", background: "activeColor" },
  ],

  brand: { activeColor: "primary", activeTextColor: "onPrimary", labelColor: "text" },

  presets: [
    { id: "violet", name: "Violet", values: { activeColor: "#6D28D9", activeTextColor: "#FFFFFF" } },
    { id: "green", name: "Checkout", values: { activeColor: "#15803D", steps: ["Cart", "Shipping", "Payment", "Review"], currentStep: 2 } },
    { id: "vertical", name: "Vertical", values: { orientation: "vertical", steps: ["Create account", "Verify email", "Set up profile", "Invite team"] } },
    { id: "ink", name: "Ink", values: { activeColor: "#0C0A09", inactiveColor: "#D6D3D1", size: 30 } },
  ],
};
