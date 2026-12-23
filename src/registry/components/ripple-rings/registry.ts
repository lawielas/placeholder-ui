import { z } from "zod";

import { hexColor } from "../../shared/schema";
import type { ComponentDefinition } from "../../types";

import { RippleRings, rippleRingsDefaults, type RippleRingsConfig } from "./component";

export const rippleRings: ComponentDefinition<RippleRingsConfig> = {
  id: "ripple-rings",
  name: "Ripple Rings",
  description: "Rings that spread out and fade, like a drop in still water or a radar ping.",
  category: "backgrounds",
  tags: ["ripple", "rings", "radar", "pulse", "sonar", "circles", "background", "animated", "creative"],
  version: "1.0.0",

  dependencies: [],
  styling: "tailwind",
  clientComponent: true,

  component: RippleRings,
  defaults: rippleRingsDefaults,

  schema: z
    .object({
      heading: z.string().max(40),
      subheading: z.string().max(80),
      baseColor: hexColor,
      headingColor: hexColor,
      ringColor: hexColor,
      origin: z.enum(["center", "bottom"]),
      ringCount: z.number().int().min(2).max(12),
      ringWidth: z.number().int().min(1).max(6),
      filled: z.boolean(),
      glow: z.boolean(),
      animate: z.boolean(),
      speed: z.number().int().min(3).max(20),
      height: z.number().int().min(240).max(640),
      borderRadius: z.number().int().min(0).max(32),
    })
    .strict(),

  controls: [
    { key: "heading", label: "Heading", type: "text", group: "Content", description: "Replaced by children in your app." },
    { key: "subheading", label: "Subheading", type: "text", group: "Content" },
    {
      key: "origin",
      label: "Start From",
      type: "select",
      group: "Rings",
      options: [
        { label: "Center", value: "center" },
        { label: "Bottom", value: "bottom" },
      ],
    },
    { key: "ringColor", label: "Ring Color", type: "color", group: "Rings" },
    { key: "ringCount", label: "Rings", type: "slider", group: "Rings", min: 2, max: 12, step: 1 },
    { key: "ringWidth", label: "Line Width", type: "slider", group: "Rings", min: 1, max: 6, step: 1, unit: "px" },
    { key: "filled", label: "Soft Fill", type: "boolean", group: "Rings" },
    { key: "glow", label: "Center Glow", type: "boolean", group: "Rings" },
    { key: "baseColor", label: "Background", type: "color", group: "Appearance" },
    { key: "headingColor", label: "Text Color", type: "color", group: "Appearance" },
    { key: "animate", label: "Animate", type: "boolean", group: "Animation" },
    { key: "speed", label: "Ripple Length", type: "slider", group: "Animation", min: 3, max: 20, step: 1, unit: "s", visibleWhen: { key: "animate", equals: true } },
    { key: "height", label: "Min Height", type: "slider", group: "Layout & Spacing", min: 240, max: 640, step: 10, unit: "px" },
    { key: "borderRadius", label: "Border Radius", type: "slider", group: "Shape", min: 0, max: 32, step: 1, unit: "px" },
  ],

  contrastPairs: [
    { label: "Text on background", foreground: "headingColor", background: "baseColor", kind: "large-text" },
  ],

  brand: { borderRadius: "radius" },

  presets: [
    { id: "water", name: "Still Water", values: { baseColor: "#04111F", headingColor: "#FFFFFF", ringColor: "#38BDF8", origin: "center", ringWidth: 1 } },
    { id: "radar", name: "Radar", values: { baseColor: "#03140A", headingColor: "#DCFCE7", ringColor: "#22C55E", origin: "bottom", ringWidth: 2 } },
    { id: "heartbeat", name: "Heartbeat", values: { baseColor: "#1A0508", headingColor: "#FFF1F2", ringColor: "#F43F5E", origin: "center", ringWidth: 1 } },
    { id: "paper", name: "Paper", values: { baseColor: "#FAFAF9", headingColor: "#1C1917", ringColor: "#A8A29E", origin: "center", ringWidth: 1 } },
  ],
};
