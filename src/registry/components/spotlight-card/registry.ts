import { z } from "zod";

import type { ComponentDefinition } from "../../types";

import {
  SpotlightCard,
  spotlightCardDefaults,
  type SpotlightCardConfig,
} from "./component";

const hexColor = z.string().regex(/^#[0-9a-fA-F]{6}$/);

export const spotlightCard: ComponentDefinition<SpotlightCardConfig> = {
  id: "spotlight-card",
  name: "Spotlight Card",
  description:
    "A card with a soft spotlight that follows your pointer or finger.",
  category: "cards",
  tags: ["card", "spotlight", "hover", "interactive"],
  version: "1.0.0",

  dependencies: [],
  styling: "tailwind",
  clientComponent: true,

  component: SpotlightCard,
  defaults: spotlightCardDefaults,

  schema: z
    .object({
      heading: z.string().max(80),
      description: z.string().max(240),
      textAlign: z.enum(["left", "center"]),
      spotlightColor: hexColor,
      spotlightOpacity: z.number().int().min(5).max(100),
      spotlightSize: z.number().int().min(100).max(800),
      backgroundColor: hexColor,
      borderColor: hexColor,
      headingColor: hexColor,
      textColor: hexColor,
      borderRadius: z.number().int().min(0).max(40),
      padding: z.number().int().min(16).max(64),
      maxWidth: z.number().int().min(240).max(640),
    })
    .strict(),

  controls: [
    { key: "heading", label: "Heading", type: "text", group: "Content" },
    {
      key: "description",
      label: "Description",
      type: "text",
      group: "Content",
      multiline: true,
    },
    {
      key: "textAlign",
      label: "Text Alignment",
      type: "select",
      group: "Content",
      options: [
        { label: "Left", value: "left" },
        { label: "Center", value: "center" },
      ],
    },
    {
      key: "spotlightColor",
      label: "Spotlight Color",
      type: "color",
      group: "Spotlight",
    },
    {
      key: "spotlightOpacity",
      label: "Spotlight Intensity",
      type: "slider",
      group: "Spotlight",
      min: 5,
      max: 100,
      step: 1,
      unit: "%",
    },
    {
      key: "spotlightSize",
      label: "Spotlight Size",
      type: "slider",
      group: "Spotlight",
      min: 100,
      max: 800,
      step: 10,
      unit: "px",
    },
    {
      key: "backgroundColor",
      label: "Background",
      type: "color",
      group: "Appearance",
    },
    {
      key: "borderColor",
      label: "Border",
      type: "color",
      group: "Appearance",
    },
    {
      key: "headingColor",
      label: "Heading Color",
      type: "color",
      group: "Appearance",
    },
    {
      key: "textColor",
      label: "Text Color",
      type: "color",
      group: "Appearance",
    },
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
      key: "padding",
      label: "Padding",
      type: "slider",
      group: "Layout & Spacing",
      min: 16,
      max: 64,
      step: 1,
      unit: "px",
    },
    {
      key: "maxWidth",
      label: "Max Width",
      type: "slider",
      group: "Layout & Spacing",
      min: 240,
      max: 640,
      step: 10,
      unit: "px",
    },
  ],

  contrastPairs: [
    {
      label: "Heading",
      foreground: "headingColor",
      background: "backgroundColor",
    },
    {
      label: "Description",
      foreground: "textColor",
      background: "backgroundColor",
    },
  ],

  brand: { spotlightColor: "primary", borderRadius: "radius" },

  presets: [
    {
      id: "violet",
      name: "Violet",
      values: {
        spotlightColor: "#8B5CF6",
        backgroundColor: "#0A0A0A",
        borderColor: "#262626",
        headingColor: "#FAFAFA",
        textColor: "#A3A3A3",
      },
    },
    {
      id: "emerald",
      name: "Emerald",
      values: {
        spotlightColor: "#10B981",
        backgroundColor: "#03120D",
        borderColor: "#123528",
        headingColor: "#ECFDF5",
        textColor: "#9CA3AF",
      },
    },
    {
      id: "amber",
      name: "Amber",
      values: {
        spotlightColor: "#F59E0B",
        backgroundColor: "#140C02",
        borderColor: "#3A2708",
        headingColor: "#FFFBEB",
        textColor: "#A8A29E",
      },
    },
    {
      id: "light",
      name: "Light",
      values: {
        spotlightColor: "#6366F1",
        spotlightOpacity: 18,
        backgroundColor: "#FFFFFF",
        borderColor: "#E5E5E5",
        headingColor: "#171717",
        textColor: "#525252",
      },
    },
  ],
};
