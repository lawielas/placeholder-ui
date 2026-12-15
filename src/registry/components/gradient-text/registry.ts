import { z } from "zod";

import type { ComponentDefinition } from "../../types";

import { GradientText, gradientTextDefaults, type GradientTextConfig } from "./component";

const hexColor = z.string().regex(/^#[0-9a-fA-F]{6}$/);

export const gradientText: ComponentDefinition<GradientTextConfig> = {
  id: "gradient-text",
  name: "Gradient Text",
  description: "Headline text filled with a slowly drifting three-color gradient.",
  category: "text",
  tags: ["text", "gradient", "heading", "typography", "animated"],
  version: "1.0.0",

  dependencies: [],
  styling: "tailwind",
  clientComponent: true,

  component: GradientText,
  defaults: gradientTextDefaults,

  schema: z
    .object({
      text: z.string().min(1).max(80),
      as: z.enum(["h1", "h2", "h3", "p"]),
      colorFrom: hexColor,
      colorVia: hexColor,
      colorTo: hexColor,
      angle: z.number().int().min(0).max(360),
      fontSize: z.number().int().min(16).max(96),
      fontWeight: z.enum(["400", "500", "600", "700", "800"]),
      letterSpacing: z.number().int().min(-4).max(8),
      animate: z.boolean(),
      duration: z.number().int().min(2000).max(15000),
    })
    .strict(),

  controls: [
    { key: "text", label: "Text", type: "text", group: "Content" },
    {
      key: "as",
      label: "HTML Element",
      type: "select",
      group: "Content",
      description: "Pick the heading level that fits your page outline.",
      options: [
        { label: "h1", value: "h1" },
        { label: "h2", value: "h2" },
        { label: "h3", value: "h3" },
        { label: "p", value: "p" },
      ],
    },
    { key: "colorFrom", label: "Start Color", type: "color", group: "Appearance" },
    { key: "colorVia", label: "Middle Color", type: "color", group: "Appearance" },
    { key: "colorTo", label: "End Color", type: "color", group: "Appearance" },
    { key: "angle", label: "Gradient Angle", type: "slider", group: "Appearance", min: 0, max: 360, step: 1, unit: "°" },
    { key: "fontSize", label: "Font Size", type: "slider", group: "Typography", min: 16, max: 96, step: 1, unit: "px" },
    {
      key: "fontWeight",
      label: "Font Weight",
      type: "select",
      group: "Typography",
      options: [
        { label: "Regular", value: "400" },
        { label: "Medium", value: "500" },
        { label: "Semibold", value: "600" },
        { label: "Bold", value: "700" },
        { label: "Extra bold", value: "800" },
      ],
    },
    { key: "letterSpacing", label: "Letter Spacing", type: "slider", group: "Typography", min: -4, max: 8, step: 1, unit: "px" },
    { key: "animate", label: "Animate Gradient", type: "boolean", group: "Animation" },
    { key: "duration", label: "Cycle Duration", type: "slider", group: "Animation", min: 2000, max: 15000, step: 500, unit: "ms", visibleWhen: { key: "animate", equals: true } },
  ],

  presets: [
    { id: "sunset", name: "Sunset", values: { colorFrom: "#6D28D9", colorVia: "#DB2777", colorTo: "#F59E0B" } },
    { id: "aurora", name: "Aurora", values: { colorFrom: "#059669", colorVia: "#0EA5E9", colorTo: "#8B5CF6" } },
    { id: "fire", name: "Fire", values: { colorFrom: "#DC2626", colorVia: "#EA580C", colorTo: "#FACC15" } },
    { id: "ink", name: "Ink", values: { colorFrom: "#0C0A09", colorVia: "#57534E", colorTo: "#0C0A09" } },
  ],
};
