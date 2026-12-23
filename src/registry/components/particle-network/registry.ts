import { z } from "zod";

import { hexColor } from "../../shared/schema";
import type { ComponentDefinition } from "../../types";

import {
  ParticleNetwork,
  particleNetworkDefaults,
  type ParticleNetworkConfig,
} from "./component";

export const particleNetwork: ComponentDefinition<ParticleNetworkConfig> = {
  id: "particle-network",
  name: "Particle Network",
  description: "Drifting points that link up with lines when they get close, and reach for your pointer.",
  category: "backgrounds",
  tags: ["particles", "network", "constellation", "nodes", "canvas", "pointer", "interactive", "background", "animated", "creative"],
  version: "1.0.0",

  dependencies: [],
  styling: "tailwind",
  clientComponent: true,

  component: ParticleNetwork,
  defaults: particleNetworkDefaults,

  schema: z
    .object({
      heading: z.string().max(40),
      subheading: z.string().max(80),
      baseColor: hexColor,
      headingColor: hexColor,
      particleColor: hexColor,
      lineColor: hexColor,
      particleCount: z.number().int().min(10).max(160),
      linkDistance: z.number().int().min(60).max(220),
      speed: z.number().int().min(1).max(20),
      interactive: z.boolean(),
      height: z.number().int().min(240).max(640),
      borderRadius: z.number().int().min(0).max(32),
    })
    .strict(),

  controls: [
    { key: "heading", label: "Heading", type: "text", group: "Content", description: "Replaced by children in your app." },
    { key: "subheading", label: "Subheading", type: "text", group: "Content" },
    { key: "particleColor", label: "Point Color", type: "color", group: "Particles" },
    { key: "lineColor", label: "Line Color", type: "color", group: "Particles" },
    { key: "particleCount", label: "Points", type: "slider", group: "Particles", min: 10, max: 160, step: 5 },
    { key: "linkDistance", label: "Link Distance", type: "slider", group: "Particles", min: 60, max: 220, step: 5, unit: "px" },
    { key: "interactive", label: "Follow Pointer", type: "boolean", group: "Particles" },
    { key: "baseColor", label: "Background", type: "color", group: "Appearance" },
    { key: "headingColor", label: "Text Color", type: "color", group: "Appearance" },
    { key: "speed", label: "Speed", type: "slider", group: "Animation", min: 1, max: 20, step: 1, description: "Reduced motion shows a still frame." },
    { key: "height", label: "Min Height", type: "slider", group: "Layout & Spacing", min: 240, max: 640, step: 10, unit: "px" },
    { key: "borderRadius", label: "Border Radius", type: "slider", group: "Shape", min: 0, max: 32, step: 1, unit: "px" },
  ],

  contrastPairs: [
    { label: "Text on background", foreground: "headingColor", background: "baseColor", kind: "large-text" },
  ],

  brand: { borderRadius: "radius" },

  presets: [
    { id: "indigo", name: "Indigo", values: { baseColor: "#0B1120", headingColor: "#F8FAFC", particleColor: "#A5B4FC", lineColor: "#6366F1" } },
    { id: "circuit", name: "Circuit", values: { baseColor: "#03130B", headingColor: "#ECFDF5", particleColor: "#6EE7B7", lineColor: "#10B981" } },
    { id: "molten", name: "Molten", values: { baseColor: "#170A04", headingColor: "#FFF7ED", particleColor: "#FDBA74", lineColor: "#EA580C" } },
    { id: "blueprint", name: "Blueprint", values: { baseColor: "#F8FAFC", headingColor: "#0F172A", particleColor: "#1D4ED8", lineColor: "#93C5FD" } },
  ],
};
