import { z } from "zod";

import { hexColor, requiredText } from "../../shared/schema";
import type { ComponentDefinition } from "../../types";

import { FileDropzone, fileDropzoneDefaults, type FileDropzoneConfig } from "./component";

export const fileDropzone: ComponentDefinition<FileDropzoneConfig> = {
  id: "file-dropzone",
  name: "File Dropzone",
  description: "Drag files in or choose them. Checks type, size and count, and says exactly what was refused and why.",
  category: "forms",
  tags: ["file", "upload", "dropzone", "drag and drop", "attachment", "files", "form", "input"],
  version: "1.0.0",

  dependencies: [],
  styling: "tailwind",
  clientComponent: true,

  component: FileDropzone,
  defaults: fileDropzoneDefaults,

  schema: z
    .object({
      title: requiredText(60, "Say what to do, like Drop files here."),
      hint: z.string().max(100),
      accept: z
        .string()
        .max(200)
        .regex(
          /^\s*((\.[\w-]+|[\w.+-]+\/([\w.+-]+|\*))\s*(,\s*(?=\S)|$))*$/,
          "List types like .pdf, image/* or text/csv, with commas.",
        ),
      maxSizeMb: z.number().int().min(1).max(100),
      maxFiles: z.number().int().min(1).max(20),
      surfaceColor: hexColor,
      textColor: hexColor,
      mutedColor: hexColor,
      accentColor: hexColor,
      errorColor: hexColor,
      borderColor: hexColor,
      borderRadius: z.number().int().min(0).max(28),
    })
    .strict(),

  controls: [
    { key: "title", label: "Title", type: "text", group: "Content" },
    { key: "hint", label: "Hint", type: "text", group: "Content", description: "Say the types and size you accept." },
    {
      key: "accept",
      label: "Accepted Types",
      type: "text",
      group: "Limits",
      description: "Like .pdf, image/*. Empty accepts anything.",
    },
    { key: "maxSizeMb", label: "Largest File", type: "slider", group: "Limits", min: 1, max: 100, step: 1, unit: "MB" },
    { key: "maxFiles", label: "Most Files", type: "slider", group: "Limits", min: 1, max: 20, step: 1 },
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
      max: 28,
      step: 1,
      unit: "px",
    },
  ],

  contrastPairs: [
    { label: "Text", foreground: "textColor", background: "surfaceColor" },
    { label: "Muted text", foreground: "mutedColor", background: "surfaceColor" },
    { label: "Icon", foreground: "accentColor", background: "surfaceColor", kind: "graphic" },
    { label: "Errors", foreground: "errorColor", background: "surfaceColor" },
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
      id: "documents",
      name: "Documents",
      values: {
        title: "Drop files here or choose them",
        hint: "PNG, JPG or PDF, up to 5 MB each",
        accept: ".png,.jpg,.jpeg,.pdf",
        maxSizeMb: 5,
        maxFiles: 4,
      },
    },
    {
      group: "Example",
      id: "photo",
      name: "One photo",
      values: {
        title: "Add a cover photo",
        hint: "Any image up to 10 MB",
        accept: "image/*",
        maxSizeMb: 10,
        maxFiles: 1,
      },
    },
    {
      group: "Theme",
      id: "light",
      name: "Light",
      values: {
        surfaceColor: "#FFFFFF",
        textColor: "#1C1917",
        mutedColor: "#6B6560",
        accentColor: "#4338CA",
        borderColor: "#A8A29E",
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
        accentColor: "#A5B4FC",
        borderColor: "#57534E",
        errorColor: "#FCA5A5",
      },
    },
  ],
};
