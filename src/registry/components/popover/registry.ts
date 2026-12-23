import { z } from "zod";

import { hexColor, requiredText } from "../../shared/schema";
import type { ComponentDefinition } from "../../types";

import { Popover, popoverDefaults, type PopoverConfig } from "./component";

export const popover: ComponentDefinition<PopoverConfig> = {
  id: "popover",
  name: "Popover",
  description: "A small panel tied to a button, with a quick form. It takes focus, closes with Escape and leaves the page usable.",
  category: "overlays",
  tags: ["popover", "popup", "dialog", "non-modal", "invite", "form", "overlay", "panel"],
  version: "1.0.0",
  stage: "overlay",

  dependencies: [],
  styling: "tailwind",
  clientComponent: true,

  component: Popover,
  defaults: popoverDefaults,

  schema: z
    .object({
      triggerLabel: requiredText(24, "Give the button a label."),
      title: requiredText(48, "A popover needs a title; it names the panel."),
      body: z.string().max(200),
      showForm: z.boolean(),
      inputLabel: requiredText(32, "Label the field."),
      placeholder: z.string().max(40),
      submitLabel: requiredText(20, "Give the send button a label."),
      doneMessage: z.string().max(48),
      side: z.enum(["bottom", "top"]),
      align: z.enum(["start", "center", "end"]),
      showArrow: z.boolean(),
      surfaceColor: hexColor,
      textColor: hexColor,
      mutedColor: hexColor,
      accentColor: hexColor,
      onAccentColor: hexColor,
      borderColor: hexColor,
      width: z.number().int().min(220).max(440),
      borderRadius: z.number().int().min(0).max(24),
    })
    .strict(),

  controls: [
    { key: "triggerLabel", label: "Button Label", type: "text", group: "Content" },
    { key: "title", label: "Title", type: "text", group: "Content" },
    { key: "body", label: "Text", type: "text", group: "Content", description: "Empty hides it." },
    { key: "showForm", label: "Show Form", type: "boolean", group: "Content" },
    { key: "inputLabel", label: "Field Label", type: "text", group: "Content", visibleWhen: { key: "showForm", equals: true } },
    { key: "placeholder", label: "Placeholder", type: "text", group: "Content", visibleWhen: { key: "showForm", equals: true } },
    { key: "submitLabel", label: "Send Label", type: "text", group: "Content", visibleWhen: { key: "showForm", equals: true } },
    { key: "doneMessage", label: "Sent Message", type: "text", group: "Content", visibleWhen: { key: "showForm", equals: true }, description: "Announced to screen readers too." },
    {
      key: "side",
      label: "Opens",
      type: "select",
      group: "Position",
      options: [
        { label: "Below", value: "bottom" },
        { label: "Above", value: "top" },
      ],
    },
    {
      key: "align",
      label: "Align",
      type: "select",
      group: "Position",
      options: [
        { label: "Start", value: "start" },
        { label: "Center", value: "center" },
        { label: "End", value: "end" },
      ],
    },
    { key: "showArrow", label: "Arrow", type: "boolean", group: "Position" },
    { key: "surfaceColor", label: "Panel Color", type: "color", group: "Appearance" },
    { key: "textColor", label: "Text Color", type: "color", group: "Appearance" },
    { key: "mutedColor", label: "Muted Color", type: "color", group: "Appearance" },
    { key: "accentColor", label: "Accent", type: "color", group: "Appearance" },
    { key: "onAccentColor", label: "Button Text Color", type: "color", group: "Appearance" },
    { key: "borderColor", label: "Border", type: "color", group: "Appearance" },
    { key: "width", label: "Width", type: "slider", group: "Shape", min: 220, max: 440, step: 4, unit: "px" },
    { key: "borderRadius", label: "Border Radius", type: "slider", group: "Shape", min: 0, max: 24, step: 1, unit: "px" },
  ],

  contrastPairs: [
    { label: "Title and labels", foreground: "textColor", background: "surfaceColor" },
    { label: "Text", foreground: "mutedColor", background: "surfaceColor" },
    { label: "Send button", foreground: "onAccentColor", background: "accentColor" },
  ],

  brand: {
    surfaceColor: "surface",
    textColor: "text",
    mutedColor: "muted",
    accentColor: "primary",
    onAccentColor: "onPrimary",
    borderColor: "border",
    borderRadius: "radius",
  },

  presets: [
    {
      group: "Theme",
      id: "light",
      name: "Light",
      values: { surfaceColor: "#FFFFFF", textColor: "#0F172A", mutedColor: "#475569", accentColor: "#0F766E", onAccentColor: "#FFFFFF", borderColor: "#E2E8F0" },
    },
    {
      group: "Theme",
      id: "dark",
      name: "Dark",
      values: { surfaceColor: "#0F172A", textColor: "#F1F5F9", mutedColor: "#94A3B8", accentColor: "#2DD4BF", onAccentColor: "#042F2E", borderColor: "#1E293B" },
    },
    {
      group: "Theme",
      id: "rose",
      name: "Rose",
      values: { surfaceColor: "#FFF1F2", textColor: "#4C0519", mutedColor: "#881337", accentColor: "#BE123C", onAccentColor: "#FFFFFF", borderColor: "#FECDD3" },
    },
  ],
};
