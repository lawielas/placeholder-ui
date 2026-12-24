import { z } from "zod";

import { hexColor, requiredText } from "../../shared/schema";
import type { ComponentDefinition } from "../../types";

import { AutoTextarea, autoTextareaDefaults, type AutoTextareaConfig } from "./component";

export const autoTextarea: ComponentDefinition<AutoTextareaConfig> = {
  id: "auto-textarea",
  name: "Auto-growing Textarea",
  description:
    "A text box that grows with what's written, with a character count that explains instead of cutting off.",
  category: "forms",
  tags: ["textarea", "auto resize", "autosize", "message", "comment", "character count", "form", "input", "multiline"],
  version: "1.0.0",

  dependencies: [],
  styling: "tailwind",
  clientComponent: true,

  component: AutoTextarea,
  defaults: autoTextareaDefaults,

  schema: z
    .object({
      label: requiredText(60, "Screen readers need a name for the field."),
      placeholder: z.string().max(100),
      helperText: z.string().max(120),
      maxLength: z.number().int().min(20).max(5000),
      showCount: z.boolean(),
      minRows: z.number().int().min(1).max(8),
      maxRows: z.number().int().min(2).max(20),
      width: z.number().int().min(220).max(640),
      surfaceColor: hexColor,
      textColor: hexColor,
      mutedColor: hexColor,
      accentColor: hexColor,
      errorColor: hexColor,
      borderColor: hexColor,
      borderRadius: z.number().int().min(0).max(24),
    })
    .strict(),

  controls: [
    { key: "label", label: "Label", type: "text", group: "Content" },
    { key: "placeholder", label: "Placeholder", type: "text", group: "Content" },
    { key: "helperText", label: "Help Text", type: "text", group: "Content" },
    { key: "showCount", label: "Character Count", type: "boolean", group: "Behavior" },
    {
      key: "maxLength",
      label: "Limit",
      type: "number",
      group: "Behavior",
      min: 20,
      max: 5000,
      step: 10,
      visibleWhen: { key: "showCount", equals: true },
    },
    { key: "minRows", label: "Starting Rows", type: "slider", group: "Behavior", min: 1, max: 8, step: 1 },
    {
      key: "maxRows",
      label: "Most Rows",
      type: "slider",
      group: "Behavior",
      min: 2,
      max: 20,
      step: 1,
      description: "Longer text scrolls.",
    },
    { key: "surfaceColor", label: "Surface", type: "color", group: "Appearance" },
    { key: "textColor", label: "Text", type: "color", group: "Appearance" },
    { key: "mutedColor", label: "Muted Text", type: "color", group: "Appearance" },
    { key: "accentColor", label: "Accent", type: "color", group: "Appearance" },
    { key: "errorColor", label: "Error", type: "color", group: "Appearance" },
    { key: "borderColor", label: "Border", type: "color", group: "Appearance" },
    {
      key: "borderRadius",
      label: "Border Radius",
      type: "slider",
      group: "Shape",
      min: 0,
      max: 24,
      step: 1,
      unit: "px",
    },
    { key: "width", label: "Width", type: "slider", group: "Shape", min: 220, max: 640, step: 4, unit: "px" },
  ],

  contrastPairs: [
    { label: "Text", foreground: "textColor", background: "surfaceColor" },
    { label: "Muted text", foreground: "mutedColor", background: "surfaceColor" },
    { label: "Over the limit", foreground: "errorColor", background: "surfaceColor" },
  ],

  brand: {
    surfaceColor: "surface",
    textColor: "text",
    mutedColor: "muted",
    accentColor: "primary",
    borderColor: "border",
    borderRadius: "radius",
  },

  presets: [
    {
      group: "Example",
      id: "feedback",
      name: "Feedback",
      values: {
        label: "What happened?",
        placeholder: "Tell us what you did and what you expected",
        helperText: "Leave out passwords and card numbers.",
        maxLength: 280,
        minRows: 3,
      },
    },
    {
      group: "Example",
      id: "comment",
      name: "Comment",
      values: { label: "Add a comment", placeholder: "Write a reply", helperText: "", maxLength: 1000, minRows: 1 },
    },
    {
      group: "Theme",
      id: "light",
      name: "Light",
      values: {
        surfaceColor: "#FFFFFF",
        textColor: "#1C1917",
        mutedColor: "#78716C",
        accentColor: "#0369A1",
        borderColor: "#D6D3D1",
        errorColor: "#B91C1C",
      },
    },
    {
      group: "Theme",
      id: "dark",
      name: "Dark",
      values: {
        surfaceColor: "#1C1917",
        textColor: "#F5F5F4",
        mutedColor: "#A8A29E",
        accentColor: "#38BDF8",
        borderColor: "#57534E",
        errorColor: "#FCA5A5",
      },
    },
  ],
};
