import { z } from "zod";

import { requiredText } from "../../shared/schema";
import { surfaceBrand, surfaceControls, surfacePairs, surfaceSchema, surfaceThemes } from "../../shared/surface";
import type { ComponentDefinition } from "../../types";

import { NumberStepper, numberStepperDefaults, type NumberStepperConfig } from "./component";

export const numberStepper: ComponentDefinition<NumberStepperConfig> = {
  id: "number-stepper",
  name: "Number Stepper",
  description: "A number with a button either side. Type it, tap it or use the arrow keys; limits are kept without fighting you.",
  category: "forms",
  tags: ["number", "stepper", "quantity", "counter", "spinbutton", "input", "form", "increment"],
  schema: z
    .object({
      ...surfaceSchema,
      label: requiredText(40),
      hint: z.string().max(100),
      unit: z.string().max(8),
      start: z.number().min(-10000).max(10000),
      min: z.number().int().min(-10000).max(10000),
      max: z.number().int().min(-10000).max(10000),
      step: z.number().min(0.05).max(1000),
      size: z.enum(["small", "medium", "large"]),
      borderRadius: z.number().int().min(0).max(28),
    })
    .strict(),
  controls: [
    { key: "label", label: "Label", group: "Content", type: "text" },
    { key: "hint", label: "Hint", group: "Content", type: "text" },
    { key: "unit", label: "Unit", group: "Content", type: "text", description: "e.g. kg" },
    { key: "start", label: "Starts At", group: "Number", type: "number", min: -10000, max: 10000, step: 0.5 },
    { key: "min", label: "Lowest", group: "Number", type: "number", min: -10000, max: 10000, step: 1 },
    { key: "max", label: "Highest", group: "Number", type: "number", min: -10000, max: 10000, step: 1 },
    { key: "step", label: "Step", group: "Number", type: "number", min: 0.05, max: 1000, step: 0.05 },
    {
      key: "size",
      label: "Size",
      group: "Shape",
      type: "select",
      options: [
        { label: "Small", value: "small" },
        { label: "Medium", value: "medium" },
        { label: "Large", value: "large" },
      ],
    },
    ...surfaceControls,
    { key: "borderRadius", label: "Corner Radius", group: "Shape", type: "slider", min: 0, max: 28, step: 1, unit: "px" },
  ],
  contrastPairs: [...surfacePairs],
  brand: { ...surfaceBrand, borderRadius: "radius" },
  presets: [
    {
      group: "Example",
      id: "guests",
      name: "Guests",
      values: { label: "Guests", hint: "Children under 3 don't count.", start: 2, min: 1, max: 12, step: 1, unit: "" },
    },
    {
      group: "Example",
      id: "weight",
      name: "Weight",
      values: { label: "Weight", hint: "", start: 7.5, min: 0, max: 40, step: 0.5, unit: "kg" },
    },
    ...surfaceThemes("#1D4ED8", "#93C5FD"),
  ],

  version: "1.0.0",
  dependencies: [],
  styling: "tailwind",
  clientComponent: true,
  component: NumberStepper,
  defaults: numberStepperDefaults,
};
