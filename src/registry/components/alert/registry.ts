import { z } from "zod";

import type { ComponentDefinition } from "../../types";

import { Alert, alertDefaults, type AlertConfig } from "./component";

const hexColor = z.string().regex(/^#[0-9a-fA-F]{6}$/);

export const alert: ComponentDefinition<AlertConfig> = {
  id: "alert",
  name: "Alert",
  description: "A dismissible message for info, success, warning and error states.",
  category: "feedback",
  tags: ["alert", "banner", "notification", "message", "callout"],
  version: "1.0.0",

  dependencies: [],
  styling: "tailwind",
  clientComponent: true,

  component: Alert,
  defaults: alertDefaults,

  schema: z
    .object({
      title: z.string().max(60),
      message: z.string().max(200),
      variant: z.enum(["info", "success", "warning", "error"]),
      showIcon: z.boolean(),
      dismissible: z.boolean(),
      reappearAfter: z.number().int().min(0).max(30),
      accentColor: hexColor,
      backgroundColor: hexColor,
      textColor: hexColor,
      borderRadius: z.number().int().min(0).max(24),
    })
    .strict(),

  controls: [
    { key: "title", label: "Title", type: "text", group: "Content" },
    { key: "message", label: "Message", type: "text", group: "Content", multiline: true },
    {
      key: "variant",
      label: "Variant",
      type: "select",
      group: "Behavior",
      description: "Sets the icon. Warning and error interrupt screen readers.",
      options: [
        { label: "Info", value: "info" },
        { label: "Success", value: "success" },
        { label: "Warning", value: "warning" },
        { label: "Error", value: "error" },
      ],
    },
    { key: "showIcon", label: "Show Icon", type: "boolean", group: "Behavior" },
    { key: "dismissible", label: "Dismissible", type: "boolean", group: "Behavior" },
    {
      key: "reappearAfter",
      label: "Reappear After",
      type: "slider",
      group: "Behavior",
      min: 0,
      max: 30,
      step: 1,
      unit: "s",
      description: "Brings the alert back after it's dismissed. 0 keeps it closed.",
      visibleWhen: { key: "dismissible", equals: true },
    },
    { key: "accentColor", label: "Accent", type: "color", group: "Appearance" },
    { key: "backgroundColor", label: "Background", type: "color", group: "Appearance" },
    { key: "textColor", label: "Text Color", type: "color", group: "Appearance" },
    { key: "borderRadius", label: "Border Radius", type: "slider", group: "Shape", min: 0, max: 24, step: 1, unit: "px" },
  ],

  contrastPairs: [
    { label: "Text", foreground: "textColor", background: "backgroundColor" },
  ],

  brand: { borderRadius: "radius" },

  presets: [
    { id: "info", name: "Info", values: { variant: "info", title: "Heads up", accentColor: "#2563EB", backgroundColor: "#EFF6FF", textColor: "#1E3A8A" } },
    { id: "success", name: "Success", values: { variant: "success", title: "Payment received", message: "We've emailed your receipt. Thanks for your order!", accentColor: "#16A34A", backgroundColor: "#F0FDF4", textColor: "#14532D" } },
    { id: "warning", name: "Warning", values: { variant: "warning", title: "Storage almost full", message: "You've used 92% of your storage. Upgrade or free up space.", accentColor: "#D97706", backgroundColor: "#FFFBEB", textColor: "#78350F" } },
    { id: "error", name: "Error", values: { variant: "error", title: "Upload failed", message: "The file is larger than 10 MB. Try a smaller file.", accentColor: "#DC2626", backgroundColor: "#FEF2F2", textColor: "#7F1D1D" } },
  ],
};
