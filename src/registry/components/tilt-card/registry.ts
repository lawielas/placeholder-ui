import { z } from "zod";

import type { ComponentDefinition } from "../../types";

import { TiltCard, tiltCardDefaults, type TiltCardConfig } from "./component";

const hexColor = z.string().regex(/^#[0-9a-fA-F]{6}$/);

export const tiltCard: ComponentDefinition<TiltCardConfig> = {
  id: "tilt-card",
  name: "Tilt Card",
  description:
    "A card that tilts in 3D toward your pointer or finger and catches the light.",
  category: "cards",
  tags: ["card", "tilt", "3d", "parallax", "hover", "creative"],
  version: "1.0.0",

  dependencies: [],
  styling: "tailwind",
  clientComponent: true,

  component: TiltCard,
  defaults: tiltCardDefaults,

  schema: z
    .object({
      eyebrow: z.string().max(30),
      heading: z.string().min(1).max(60),
      text: z.string().max(200),
      backgroundColor: hexColor,
      textColor: hexColor,
      mutedColor: hexColor,
      accentColor: hexColor,
      maxTilt: z.number().int().min(2).max(30),
      perspective: z.number().int().min(300).max(2000),
      hoverScale: z.number().int().min(100).max(110),
      glare: z.boolean(),
      glareOpacity: z.number().int().min(5).max(80),
      borderRadius: z.number().int().min(0).max(40),
      width: z.number().int().min(240).max(480),
    })
    .strict(),

  controls: [
    { key: "eyebrow", label: "Eyebrow", type: "text", group: "Content" },
    { key: "heading", label: "Heading", type: "text", group: "Content" },
    {
      key: "text",
      label: "Text",
      type: "text",
      group: "Content",
      multiline: true,
    },
    {
      key: "maxTilt",
      label: "Max Tilt",
      type: "slider",
      group: "3D Effect",
      min: 2,
      max: 30,
      step: 1,
      unit: "°",
    },
    {
      key: "perspective",
      label: "Perspective",
      type: "slider",
      group: "3D Effect",
      min: 300,
      max: 2000,
      step: 50,
      unit: "px",
      description: "Lower values look more dramatic.",
    },
    {
      key: "hoverScale",
      label: "Hover Scale",
      type: "slider",
      group: "3D Effect",
      min: 100,
      max: 110,
      step: 1,
      unit: "%",
    },
    { key: "glare", label: "Glare", type: "boolean", group: "3D Effect" },
    {
      key: "glareOpacity",
      label: "Glare Strength",
      type: "slider",
      group: "3D Effect",
      min: 5,
      max: 80,
      step: 1,
      unit: "%",
      visibleWhen: { key: "glare", equals: true },
    },
    {
      key: "backgroundColor",
      label: "Background",
      type: "color",
      group: "Appearance",
    },
    {
      key: "textColor",
      label: "Heading Color",
      type: "color",
      group: "Appearance",
    },
    {
      key: "mutedColor",
      label: "Text Color",
      type: "color",
      group: "Appearance",
    },
    { key: "accentColor", label: "Accent", type: "color", group: "Appearance" },
    {
      key: "borderRadius",
      label: "Border Radius",
      type: "slider",
      group: "Shape",
      min: 0,
      max: 40,
      step: 1,
      unit: "px",
    },
    {
      key: "width",
      label: "Max Width",
      type: "slider",
      group: "Layout & Spacing",
      min: 240,
      max: 480,
      step: 10,
      unit: "px",
    },
  ],

  contrastPairs: [
    {
      label: "Heading",
      foreground: "textColor",
      background: "backgroundColor",
    },
    { label: "Text", foreground: "mutedColor", background: "backgroundColor" },
  ],

  brand: { accentColor: "primary", borderRadius: "radius" },

  presets: [
    {
      id: "graphite",
      name: "Graphite",
      values: {
        backgroundColor: "#18181B",
        textColor: "#FAFAFA",
        mutedColor: "#A1A1AA",
        accentColor: "#8B5CF6",
      },
    },
    {
      id: "paper",
      name: "Paper",
      values: {
        backgroundColor: "#FFFFFF",
        textColor: "#0C0A09",
        mutedColor: "#57534E",
        accentColor: "#F97316",
      },
    },
    {
      id: "midnight",
      name: "Midnight",
      values: {
        backgroundColor: "#0B1120",
        textColor: "#E0F2FE",
        mutedColor: "#94A3B8",
        accentColor: "#38BDF8",
      },
    },
    {
      id: "dramatic",
      name: "Dramatic",
      values: { maxTilt: 24, perspective: 500, hoverScale: 106 },
    },
  ],
};
