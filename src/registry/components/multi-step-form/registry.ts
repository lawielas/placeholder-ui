import { z } from "zod";

import { hexColor, listOf, requiredText } from "../../shared/schema";
import { surfaceBrand, surfaceControls, surfacePairs, surfaceSchema, surfaceThemes } from "../../shared/surface";
import type { ComponentDefinition } from "../../types";

import { MultiStepForm, multiStepFormDefaults, type MultiStepFormConfig } from "./component";

export const multiStepForm: ComponentDefinition<MultiStepFormConfig> = {
  id: "multi-step-form",
  name: "Multi-step Form",
  description: "A long form in short steps. Each is checked before the next, nothing typed is lost, and it ends with a review.",
  category: "forms",
  tags: ["form", "wizard", "steps", "multi-step", "onboarding", "checkout", "booking", "input"],
  schema: z
    .object({
      steps: listOf(
        z
          .object({
            title: requiredText(60, "Name this step."),
            text: z.string().max(160),
            fields: z.array(requiredText(40)).min(1, "Add at least one field.").max(6),
          })
          .strict(),
        1,
        6,
        "step",
      ),
      ...surfaceSchema,
      label: requiredText(40),
      showReview: z.boolean(),
      submitLabel: requiredText(30),
      successTitle: requiredText(60),
      successText: z.string().max(160),
      errorColor: hexColor,
      width: z.number().int().min(300).max(760),
      borderRadius: z.number().int().min(0).max(28),
    })
    .strict(),
  controls: [
    { key: "label", label: "Form Name", group: "Content", type: "text" },
    {
      key: "steps",
      label: "Steps",
      type: "list",
      group: "Content",
      itemLabel: "Step",
      min: 1,
      max: 6,
      fields: [
        { key: "title", label: "Title", type: "text" },
        { key: "text", label: "Text", type: "text" },
        { key: "fields", label: "Fields", type: "strings", itemLabel: "Field", max: 6, description: "End a label with * to require it." },
      ],
      newItem: { title: "One more thing", text: "", fields: ["How did you hear about us?"] },
    },
    { key: "showReview", label: "Review Before Sending", group: "Content", type: "boolean" },
    { key: "submitLabel", label: "Send Button", group: "Content", type: "text" },
    { key: "successTitle", label: "Sent Title", group: "Content", type: "text" },
    { key: "successText", label: "Sent Text", group: "Content", type: "text" },
    ...surfaceControls,
    { key: "errorColor", label: "Error", group: "Appearance", type: "color" },
    { key: "width", label: "Width", group: "Shape", type: "slider", min: 300, max: 760, step: 10, unit: "px" },
    { key: "borderRadius", label: "Corner Radius", group: "Shape", type: "slider", min: 0, max: 28, step: 1, unit: "px" },
  ],
  contrastPairs: [...surfacePairs, { label: "Errors", foreground: "errorColor", background: "surfaceColor" }],
  brand: { ...surfaceBrand, borderRadius: "radius" },
  explainer: {
    summary: "One question at a time, without the usual costs of splitting a form.",
    steps: [
      {
        title: "Focus goes to the first problem",
        body: "Continue checks only the step you're on. If something's missing, focus lands on that field with the reason tied to it.",
        diagram: "first-error-focus",
      },
      {
        title: "You always know where you are",
        body: "A new step moves focus to its title, so screen readers read it and the next Tab is the first field. “Step 2 of 4” is written out, not just drawn.",
        diagram: "labelled-regions",
      },
      {
        title: "Motion that respects people",
        body: "The progress bar fills smoothly, unless reduced motion is on.",
        diagram: "reduced-motion",
      },
    ],
  },
  presets: [
    {
      group: "Example",
      id: "visit",
      name: "Visit",
      values: { label: "Book a visit", steps: multiStepFormDefaults.steps, submitLabel: "Send request" },
    },
    {
      group: "Example",
      id: "onboarding",
      name: "Onboarding",
      values: {
        label: "Set up your workspace",
        submitLabel: "Create workspace",
        steps: [
          { title: "Your workspace", text: "You can change the name later.", fields: ["Workspace name*"] },
          { title: "Your team", text: "Invite someone now, or skip this.", fields: ["Teammate's email"] },
        ],
      },
    },
    ...surfaceThemes("#6D28D9", "#C4B5FD", { errorColor: "#B91C1C" }, { errorColor: "#FCA5A5" }),
  ],

  version: "1.0.0",
  dependencies: [],
  styling: "tailwind",
  clientComponent: true,
  component: MultiStepForm,
  defaults: multiStepFormDefaults,
};
