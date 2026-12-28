import { z } from "zod";

import { hexColor, requiredText } from "../../shared/schema";
import type { ComponentDefinition } from "../../types";

import { PhoneInput, phoneInputDefaults, type PhoneInputConfig } from "./component";

export const phoneInput: ComponentDefinition<PhoneInputConfig> = {
  id: "phone-input",
  name: "Phone Input",
  description: "A phone number with its country. Paste a full number and the country follows; wrong lengths are explained.",
  category: "forms",
  tags: ["phone", "telephone", "mobile", "country code", "international", "form", "input"],
  schema: z
    .object({
      surfaceColor: hexColor,
      textColor: hexColor,
      mutedColor: hexColor,
      accentColor: hexColor,
      borderColor: hexColor,
      label: requiredText(40),
      hint: z.string().max(100),
      country: z.enum(["AU", "BR", "CA", "FR", "DE", "IN", "IE", "JP", "NL", "NG", "NO", "SG", "ZA", "ES", "SE", "GB", "US"]),
      errorColor: hexColor,
      width: z.number().int().min(260).max(560),
      borderRadius: z.number().int().min(0).max(22),
    })
    .strict(),
  controls: [
    { key: "label", label: "Label", group: "Content", type: "text" },
    { key: "hint", label: "Hint", group: "Content", type: "text", description: "Say why you ask." },
    {
      key: "country",
      label: "Country at First",
      group: "Content",
      type: "select",
      options: [
        { label: "Australia", value: "AU" },
        { label: "Brazil", value: "BR" },
        { label: "Canada", value: "CA" },
        { label: "France", value: "FR" },
        { label: "Germany", value: "DE" },
        { label: "India", value: "IN" },
        { label: "Ireland", value: "IE" },
        { label: "Japan", value: "JP" },
        { label: "Netherlands", value: "NL" },
        { label: "Nigeria", value: "NG" },
        { label: "Norway", value: "NO" },
        { label: "Singapore", value: "SG" },
        { label: "South Africa", value: "ZA" },
        { label: "Spain", value: "ES" },
        { label: "Sweden", value: "SE" },
        { label: "United Kingdom", value: "GB" },
        { label: "United States", value: "US" },
      ],
    },
    { key: "surfaceColor", label: "Surface", group: "Appearance", type: "color" },
    { key: "textColor", label: "Text", group: "Appearance", type: "color" },
    { key: "mutedColor", label: "Muted Text", group: "Appearance", type: "color" },
    { key: "accentColor", label: "Accent", group: "Appearance", type: "color" },
    { key: "borderColor", label: "Border", group: "Appearance", type: "color" },
    { key: "errorColor", label: "Error", group: "Appearance", type: "color" },
    { key: "width", label: "Width", group: "Shape", type: "slider", min: 260, max: 560, step: 10, unit: "px" },
    { key: "borderRadius", label: "Corner Radius", group: "Shape", type: "slider", min: 0, max: 22, step: 1, unit: "px" },
  ],
  contrastPairs: [
    { label: "Text", foreground: "textColor", background: "surfaceColor" },
    { label: "Muted text", foreground: "mutedColor", background: "surfaceColor" },
    { label: "Focus ring", foreground: "accentColor", background: "surfaceColor", kind: "graphic" },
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
      group: "Theme",
      id: "light",
      name: "Light",
      values: {
        surfaceColor: "#FFFFFF",
        textColor: "#1C1917",
        mutedColor: "#57534E",
        accentColor: "#4338CA",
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
        accentColor: "#A5B4FC",
        borderColor: "#57534E",
        errorColor: "#FCA5A5",
      },
    },
  ],

  version: "1.0.0",
  dependencies: [],
  styling: "tailwind",
  clientComponent: true,
  component: PhoneInput,
  defaults: phoneInputDefaults,
};
