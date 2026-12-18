import { z } from "zod";

import type { ComponentDefinition } from "../../types";

import { Starfield, starfieldDefaults, type StarfieldConfig } from "./component";

const hexColor = z.string().regex(/^#[0-9a-fA-F]{6}$/);

export const starfield: ComponentDefinition<StarfieldConfig> = {
  id: "starfield",
  name: "Starfield",
  description: "Drifting, twinkling stars on a canvas, with shooting stars and a nebula glow.",
  category: "backgrounds",
  tags: ["background", "stars", "space", "night", "canvas", "particles", "animated", "creative"],
  version: "1.0.0",

  dependencies: [],
  styling: "tailwind",
  clientComponent: true,

  component: Starfield,
  defaults: starfieldDefaults,

  schema: z
    .object({
      heading: z.string().max(40),
      subheading: z.string().max(80),
      baseColor: hexColor,
      starColor: hexColor,
      headingColor: hexColor,
      starCount: z.number().int().min(20).max(800),
      drift: z.number().int().min(0).max(60),
      twinkle: z.boolean(),
      shootingStars: z.boolean(),
      nebula: z.boolean(),
      nebulaColor: hexColor,
      height: z.number().int().min(200).max(640),
      borderRadius: z.number().int().min(0).max(32),
    })
    .strict(),

  controls: [
    { key: "heading", label: "Heading", type: "text", group: "Content", description: "Replaced by children in your app." },
    { key: "subheading", label: "Subheading", type: "text", group: "Content" },
    { key: "starCount", label: "Stars", type: "slider", group: "Sky", min: 20, max: 800, step: 10 },
    { key: "drift", label: "Drift Speed", type: "slider", group: "Sky", min: 0, max: 60, step: 1, unit: "px/s" },
    { key: "twinkle", label: "Twinkle", type: "boolean", group: "Sky" },
    { key: "shootingStars", label: "Shooting Stars", type: "boolean", group: "Sky" },
    { key: "nebula", label: "Nebula Glow", type: "boolean", group: "Sky" },
    { key: "nebulaColor", label: "Nebula Color", type: "color", group: "Sky", visibleWhen: { key: "nebula", equals: true } },
    { key: "baseColor", label: "Sky Color", type: "color", group: "Appearance" },
    { key: "starColor", label: "Star Color", type: "color", group: "Appearance" },
    { key: "headingColor", label: "Text Color", type: "color", group: "Appearance" },
    { key: "height", label: "Min Height", type: "slider", group: "Layout & Spacing", min: 200, max: 640, step: 10, unit: "px" },
    { key: "borderRadius", label: "Border Radius", type: "slider", group: "Shape", min: 0, max: 32, step: 1, unit: "px" },
  ],

  contrastPairs: [
    { label: "Text on sky", foreground: "headingColor", background: "baseColor", kind: "large-text" },
  ],

  brand: { borderRadius: "radius" },

  presets: [
    { id: "deep-space", name: "Deep space", values: { baseColor: "#020617", nebulaColor: "#6366F1", starCount: 220 } },
    { id: "galaxy", name: "Galaxy", values: { baseColor: "#0F0520", nebulaColor: "#D946EF", starCount: 400, drift: 14 } },
    { id: "calm", name: "Calm night", values: { baseColor: "#0B1120", nebula: false, shootingStars: false, drift: 2, starCount: 140 } },
  ],
};
