import { z } from "zod";

import type { ComponentDefinition } from "../../types";

import { ToastStack, toastStackDefaults, type ToastStackConfig } from "./component";

const hexColor = z.string().regex(/^#[0-9a-fA-F]{6}$/);

export const toastStack: ComponentDefinition<ToastStackConfig> = {
  id: "toast-stack",
  name: "Toast Stack",
  description: "Notifications that slide in, stack and count down, pausing while you read them.",
  category: "feedback",
  tags: ["toast", "notification", "snackbar", "alert", "stack", "animated", "creative"],
  version: "1.0.0",

  dependencies: [],
  styling: "tailwind",
  clientComponent: true,

  component: ToastStack,
  defaults: toastStackDefaults,

  schema: z
    .object({
      triggerLabel: z.string().min(1).max(30),
      title: z.string().min(1).max(60),
      message: z.string().max(140),
      variant: z.enum(["success", "info", "warning", "error"]),
      duration: z.number().int().min(2000).max(12000),
      position: z.enum(["top-right", "bottom-right", "bottom-center"]),
      showProgress: z.boolean(),
      accentColor: hexColor,
      backgroundColor: hexColor,
      textColor: hexColor,
      borderRadius: z.number().int().min(0).max(24),
    })
    .strict(),

  controls: [
    { key: "triggerLabel", label: "Button Text", type: "text", group: "Content" },
    { key: "title", label: "Title", type: "text", group: "Content" },
    { key: "message", label: "Message", type: "text", group: "Content" },
    {
      key: "variant",
      label: "Icon",
      type: "select",
      group: "Content",
      options: [
        { label: "Success", value: "success" },
        { label: "Info", value: "info" },
        { label: "Warning", value: "warning" },
        { label: "Error", value: "error" },
      ],
    },
    { key: "duration", label: "Visible For", type: "slider", group: "Behavior", min: 2000, max: 12000, step: 500, unit: "ms", description: "The timer pauses while the toast is hovered or focused." },
    {
      key: "position",
      label: "Position",
      type: "select",
      group: "Behavior",
      options: [
        { label: "Bottom right", value: "bottom-right" },
        { label: "Top right", value: "top-right" },
        { label: "Bottom center", value: "bottom-center" },
      ],
    },
    { key: "showProgress", label: "Countdown Bar", type: "boolean", group: "Behavior" },
    { key: "accentColor", label: "Accent", type: "color", group: "Appearance" },
    { key: "backgroundColor", label: "Background", type: "color", group: "Appearance" },
    { key: "textColor", label: "Text Color", type: "color", group: "Appearance" },
    { key: "borderRadius", label: "Border Radius", type: "slider", group: "Shape", min: 0, max: 24, step: 1, unit: "px" },
  ],

  contrastPairs: [
    { label: "Text", foreground: "textColor", background: "backgroundColor" },
    { label: "Icon and countdown", foreground: "accentColor", background: "backgroundColor", kind: "graphic" },
  ],

  brand: { accentColor: "primary", backgroundColor: "surface", textColor: "text", borderRadius: "radius" },

  presets: [
    { id: "success", name: "Success", values: { variant: "success", title: "Changes saved", message: "Your profile was updated.", accentColor: "#15803D" } },
    { id: "info", name: "Info", values: { variant: "info", title: "New version available", message: "Refresh to get the latest features.", accentColor: "#1D4ED8" } },
    { id: "error", name: "Error", values: { variant: "error", title: "Upload failed", message: "Check your connection and try again.", accentColor: "#B91C1C" } },
    { group: "Theme", id: "light", name: "Light", values: { backgroundColor: "#FFFFFF", textColor: "#1C1917", accentColor: "#15803D" } },
    { group: "Theme", id: "dark", name: "Dark", values: { backgroundColor: "#18181B", textColor: "#FAFAFA", accentColor: "#4ADE80" } },
  ],
};
