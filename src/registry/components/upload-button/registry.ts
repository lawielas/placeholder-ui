import { z } from "zod";

import type { ComponentDefinition } from "../../types";

import { UploadButton, uploadButtonDefaults, type UploadButtonConfig } from "./component";

const hexColor = z.string().regex(/^#[0-9a-fA-F]{6}$/);

export const uploadButton: ComponentDefinition<UploadButtonConfig> = {
  id: "upload-button",
  name: "Upload Button",
  description: "A button that stretches into a progress bar and fills as the file uploads.",
  category: "buttons",
  tags: ["button", "upload", "file", "progress", "progress bar", "morph", "loading", "creative"],
  version: "1.0.0",

  dependencies: [],
  styling: "tailwind",
  clientComponent: true,

  component: UploadButton,
  defaults: uploadButtonDefaults,

  schema: z
    .object({
      label: z.string().trim().min(1, "The button needs a label.").max(40),
      uploadingLabel: z.string().trim().min(1, "Write what's happening, e.g. Uploading.").max(30),
      doneLabel: z.string().trim().min(1, "Write what happened.").max(30),
      errorLabel: z.string().trim().min(1, "Write what to do if it fails.").max(40),
      accept: z
        .string()
        .max(120)
        .regex(/^[\w.,*/+\- ]*$/, "Use file types like .pdf, .png or image/*, separated by commas."),
      simulate: z.boolean(),
      simulateDuration: z.number().int().min(1000).max(10000),
      barWidth: z.number().int().min(180).max(480),
      resetAfter: z.number().int().min(1000).max(8000),
      backgroundColor: hexColor,
      textColor: hexColor,
      trackColor: hexColor,
      trackTextColor: hexColor,
      borderRadius: z.number().int().min(0).max(999),
      paddingX: z.number().int().min(12).max(48),
      paddingY: z.number().int().min(6).max(24),
      fontSize: z.number().int().min(12).max(22),
    })
    .strict(),

  controls: [
    { key: "label", label: "Button Text", type: "text", group: "Content" },
    { key: "uploadingLabel", label: "Uploading Text", type: "text", group: "Content", description: "Followed by the percentage, e.g. Uploading 42%." },
    { key: "doneLabel", label: "Done Text", type: "text", group: "Content" },
    { key: "errorLabel", label: "Error Text", type: "text", group: "Content" },
    {
      key: "simulate",
      label: "Simulate Upload",
      type: "boolean",
      group: "Behavior",
      description: "For demos. Turn off to open the file picker and pass an upload(file, report) function that reports real progress.",
    },
    { key: "simulateDuration", label: "Simulated Time", type: "slider", group: "Behavior", min: 1000, max: 10000, step: 250, unit: "ms", visibleWhen: { key: "simulate", equals: true } },
    { key: "accept", label: "Accepted Files", type: "text", group: "Behavior", description: "e.g. .pdf,.png or image/*. Empty accepts anything.", visibleWhen: { key: "simulate", equals: false } },
    { key: "resetAfter", label: "Reset After", type: "slider", group: "Behavior", min: 1000, max: 8000, step: 250, unit: "ms" },
    { key: "backgroundColor", label: "Button & Fill", type: "color", group: "Appearance" },
    { key: "textColor", label: "Text on Fill", type: "color", group: "Appearance" },
    { key: "trackColor", label: "Track", type: "color", group: "Appearance" },
    { key: "trackTextColor", label: "Text on Track", type: "color", group: "Appearance" },
    { key: "barWidth", label: "Bar Width", type: "slider", group: "Layout & Spacing", min: 180, max: 480, step: 10, unit: "px" },
    { key: "borderRadius", label: "Border Radius", type: "slider", group: "Shape", min: 0, max: 999, step: 1, unit: "px" },
    { key: "paddingX", label: "Horizontal Padding", type: "slider", group: "Layout & Spacing", min: 12, max: 48, step: 1, unit: "px" },
    { key: "paddingY", label: "Vertical Padding", type: "slider", group: "Layout & Spacing", min: 6, max: 24, step: 1, unit: "px" },
    { key: "fontSize", label: "Font Size", type: "slider", group: "Typography", min: 12, max: 22, step: 1, unit: "px" },
  ],

  contrastPairs: [
    { label: "Text on button and fill", foreground: "textColor", background: "backgroundColor" },
    { label: "Text on track", foreground: "trackTextColor", background: "trackColor" },
  ],

  brand: { backgroundColor: "primary", textColor: "onPrimary" },

  presets: [
    { id: "blue", name: "Blue", values: { backgroundColor: "#2563EB", textColor: "#FFFFFF", trackColor: "#DBEAFE", trackTextColor: "#1E3A8A" } },
    { id: "emerald", name: "Emerald", values: { backgroundColor: "#047857", textColor: "#FFFFFF", trackColor: "#D1FAE5", trackTextColor: "#064E3B" } },
    { id: "ink", name: "Ink", values: { backgroundColor: "#0C0A09", textColor: "#FFFFFF", trackColor: "#E7E5E4", trackTextColor: "#0C0A09", borderRadius: 12 } },
    { id: "violet", name: "Violet", values: { backgroundColor: "#6D28D9", textColor: "#FFFFFF", trackColor: "#EDE9FE", trackTextColor: "#4C1D95", barWidth: 320 } },
  ],
};
