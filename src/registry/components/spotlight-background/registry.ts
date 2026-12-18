import { z } from "zod";

import type { ComponentDefinition } from "../../types";

import {
  SpotlightBackground,
  spotlightBackgroundDefaults,
  type SpotlightBackgroundConfig,
} from "./component";

const hexColor = z.string().regex(/^#[0-9a-fA-F]{6}$/);

export const spotlightBackground: ComponentDefinition<SpotlightBackgroundConfig> =
  {
    id: "spotlight-background",
    name: "Spotlight Background",
    description:
      "A large, soft light that follows your pointer or finger across a section.",
    category: "backgrounds",
    tags: ["background", "spotlight", "light", "pointer", "hero", "creative"],
    version: "1.0.0",

    dependencies: [],
    styling: "tailwind",
    clientComponent: true,

    component: SpotlightBackground,
    defaults: spotlightBackgroundDefaults,

    schema: z
      .object({
        heading: z.string().max(40),
        subheading: z.string().max(80),
        baseColor: hexColor,
        headingColor: hexColor,
        spotlightColor: hexColor,
        spotlightSize: z.number().int().min(200).max(1000),
        intensity: z.number().int().min(10).max(80),
        followPointer: z.boolean(),
        gridOverlay: z.boolean(),
        height: z.number().int().min(200).max(640),
        borderRadius: z.number().int().min(0).max(32),
      })
      .strict(),

    controls: [
      {
        key: "heading",
        label: "Heading",
        type: "text",
        group: "Content",
        description: "Replaced by children in your app.",
      },
      {
        key: "subheading",
        label: "Subheading",
        type: "text",
        group: "Content",
      },
      {
        key: "followPointer",
        label: "Follow Pointer",
        type: "boolean",
        group: "Spotlight",
        description: "Off: a fixed beam from the top.",
      },
      {
        key: "spotlightColor",
        label: "Light Color",
        type: "color",
        group: "Spotlight",
      },
      {
        key: "spotlightSize",
        label: "Light Size",
        type: "slider",
        group: "Spotlight",
        min: 200,
        max: 1000,
        step: 20,
        unit: "px",
      },
      {
        key: "intensity",
        label: "Intensity",
        type: "slider",
        group: "Spotlight",
        min: 10,
        max: 80,
        step: 1,
        unit: "%",
      },
      {
        key: "gridOverlay",
        label: "Faint Grid",
        type: "boolean",
        group: "Appearance",
      },
      {
        key: "baseColor",
        label: "Background",
        type: "color",
        group: "Appearance",
      },
      {
        key: "headingColor",
        label: "Text Color",
        type: "color",
        group: "Appearance",
      },
      {
        key: "height",
        label: "Min Height",
        type: "slider",
        group: "Layout & Spacing",
        min: 200,
        max: 640,
        step: 10,
        unit: "px",
      },
      {
        key: "borderRadius",
        label: "Border Radius",
        type: "slider",
        group: "Shape",
        min: 0,
        max: 32,
        step: 1,
        unit: "px",
      },
    ],

    contrastPairs: [
      {
        label: "Text on background",
        foreground: "headingColor",
        background: "baseColor",
        kind: "large-text",
      },
    ],

    brand: { borderRadius: "radius" },

    presets: [
      {
        id: "violet",
        name: "Violet",
        values: {
          baseColor: "#09090B",
          spotlightColor: "#A78BFA",
          headingColor: "#FAFAFA",
        },
      },
      {
        id: "cyan",
        name: "Cyan",
        values: {
          baseColor: "#020617",
          spotlightColor: "#22D3EE",
          headingColor: "#ECFEFF",
        },
      },
      {
        id: "warm",
        name: "Warm",
        values: {
          baseColor: "#1C1917",
          spotlightColor: "#FB923C",
          headingColor: "#FFF7ED",
        },
      },
      {
        id: "beam",
        name: "Stage beam",
        values: { followPointer: false, spotlightSize: 700, intensity: 50 },
      },
    ],
  };
