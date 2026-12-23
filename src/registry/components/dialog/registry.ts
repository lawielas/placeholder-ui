import { z } from "zod";

import { hexColor } from "../../shared/schema";
import type { ComponentDefinition } from "../../types";

import { Dialog, dialogDefaults, type DialogConfig } from "./component";

export const dialog: ComponentDefinition<DialogConfig> = {
  id: "dialog",
  name: "Dialog",
  description: "A modal dialog that traps focus, closes with Escape and returns focus, with a safe confirm-before-deleting mode.",
  category: "overlays",
  tags: ["dialog", "modal", "confirm", "alert dialog", "popup", "overlay", "focus trap", "delete"],
  version: "1.0.0",
  stage: "overlay",

  dependencies: [],
  styling: "tailwind",
  clientComponent: true,

  component: Dialog,
  defaults: dialogDefaults,

  schema: z
    .object({
      triggerLabel: z.string().trim().min(1, "Give the button a label.").max(30),
      title: z.string().trim().min(1, "A dialog needs a title; it names the dialog.").max(60),
      description: z.string().max(240),
      confirmLabel: z.string().trim().min(1, "Give the confirm button a label.").max(24),
      cancelLabel: z.string().max(24),
      tone: z.enum(["default", "danger"]),
      showIcon: z.boolean(),
      showClose: z.boolean(),
      closeOnBackdrop: z.boolean(),
      size: z.enum(["sm", "md", "lg"]),
      motion: z.enum(["zoom", "rise", "none"]),
      surfaceColor: hexColor,
      textColor: hexColor,
      mutedColor: hexColor,
      accentColor: hexColor,
      onAccentColor: hexColor,
      borderColor: hexColor,
      backdropOpacity: z.number().int().min(0).max(90),
      backdropBlur: z.number().int().min(0).max(16),
      borderRadius: z.number().int().min(0).max(28),
    })
    .strict(),

  controls: [
    { key: "triggerLabel", label: "Button Label", type: "text", group: "Content" },
    { key: "title", label: "Title", type: "text", group: "Content" },
    { key: "description", label: "Description", type: "text", group: "Content" },
    { key: "confirmLabel", label: "Confirm Label", type: "text", group: "Content" },
    { key: "cancelLabel", label: "Cancel Label", type: "text", group: "Content", description: "Empty hides it." },
    {
      key: "tone",
      label: "Tone",
      type: "select",
      group: "Behavior",
      options: [
        { label: "Default", value: "default" },
        { label: "Destructive", value: "danger" },
      ],
      description: "Destructive puts focus on Cancel first.",
    },
    { key: "showIcon", label: "Show Icon", type: "boolean", group: "Behavior" },
    { key: "showClose", label: "Close Button", type: "boolean", group: "Behavior" },
    { key: "closeOnBackdrop", label: "Close on Outside Click", type: "boolean", group: "Behavior" },
    {
      key: "size",
      label: "Size",
      type: "select",
      group: "Layout & Spacing",
      options: [
        { label: "Small", value: "sm" },
        { label: "Medium", value: "md" },
        { label: "Large", value: "lg" },
      ],
    },
    {
      key: "motion",
      label: "Entrance",
      type: "select",
      group: "Animation",
      options: [
        { label: "Zoom", value: "zoom" },
        { label: "Rise", value: "rise" },
        { label: "None", value: "none" },
      ],
      description: "Skipped when reduced motion is on.",
    },
    { key: "surfaceColor", label: "Dialog Color", type: "color", group: "Appearance" },
    { key: "textColor", label: "Text Color", type: "color", group: "Appearance" },
    { key: "mutedColor", label: "Muted Color", type: "color", group: "Appearance" },
    { key: "accentColor", label: "Accent", type: "color", group: "Appearance" },
    { key: "onAccentColor", label: "Button Text Color", type: "color", group: "Appearance" },
    { key: "borderColor", label: "Border", type: "color", group: "Appearance" },
    { key: "backdropOpacity", label: "Backdrop Darkness", type: "slider", group: "Appearance", min: 0, max: 90, step: 5, unit: "%" },
    { key: "backdropBlur", label: "Backdrop Blur", type: "slider", group: "Appearance", min: 0, max: 16, step: 1, unit: "px" },
    { key: "borderRadius", label: "Border Radius", type: "slider", group: "Shape", min: 0, max: 28, step: 1, unit: "px" },
  ],

  contrastPairs: [
    { label: "Title", foreground: "textColor", background: "surfaceColor" },
    { label: "Description", foreground: "mutedColor", background: "surfaceColor" },
    { label: "Button text", foreground: "onAccentColor", background: "accentColor" },
  ],

  brand: {
    surfaceColor: "surface",
    textColor: "text",
    mutedColor: "muted",
    borderColor: "border",
    borderRadius: "radius",
  },

  presets: [
    {
      group: "Kind",
      id: "destructive",
      name: "Destructive",
      values: {
        triggerLabel: "Delete project",
        title: "Delete this project?",
        description: "The project, its files and its history will be removed for everyone. You can't undo this.",
        confirmLabel: "Delete project",
        cancelLabel: "Cancel",
        tone: "danger",
        accentColor: "#B91C1C",
        onAccentColor: "#FFFFFF",
      },
    },
    {
      group: "Kind",
      id: "confirm",
      name: "Confirm",
      values: {
        triggerLabel: "Publish changes",
        title: "Publish your changes?",
        description: "Your edits go live for everyone right away. You can roll back from the history at any time.",
        confirmLabel: "Publish",
        cancelLabel: "Not yet",
        tone: "default",
        accentColor: "#6D28D9",
        onAccentColor: "#FFFFFF",
      },
    },
    {
      group: "Theme",
      id: "light",
      name: "Light",
      values: { surfaceColor: "#FFFFFF", textColor: "#1C1917", mutedColor: "#57534E", borderColor: "#E7E5E4" },
    },
    {
      group: "Theme",
      id: "dark",
      name: "Dark",
      values: { surfaceColor: "#1C1917", textColor: "#FAFAF9", mutedColor: "#A8A29E", borderColor: "#292524" },
    },
  ],
};
