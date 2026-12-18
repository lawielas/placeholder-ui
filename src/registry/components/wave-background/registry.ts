import { z } from "zod";

import type { ComponentDefinition } from "../../types";

import { WaveBackground, waveBackgroundDefaults, type WaveBackgroundConfig } from "./component";

const hexColor = z.string().regex(/^#[0-9a-fA-F]{6}$/);

export const waveBackground: ComponentDefinition<WaveBackgroundConfig> = {
  id: "wave-background",
  name: "Wave Background",
  description: "Layered waves that drift gently across the bottom of a section.",
  category: "backgrounds",
  tags: ["background", "waves", "ocean", "hero", "svg", "animated", "creative"],
  version: "1.0.0",

  dependencies: [],
  styling: "tailwind",
  clientComponent: true,

  component: WaveBackground,
  defaults: waveBackgroundDefaults,

  schema: z
    .object({
      heading: z.string().max(60),
      subheading: z.string().max(140),
      layers: z.number().int().min(1).max(4),
      waveHeight: z.number().int().min(20).max(70),
      speed: z.number().int().min(4).max(40),
      animate: z.boolean(),
      backgroundColor: hexColor,
      waveColor: hexColor,
      textColor: hexColor,
      height: z.number().int().min(200).max(640),
      borderRadius: z.number().int().min(0).max(40),
    })
    .strict(),

  controls: [
    { key: "heading", label: "Heading", type: "text", group: "Content" },
    { key: "subheading", label: "Subheading", type: "text", multiline: true, group: "Content" },
    { key: "layers", label: "Wave Layers", type: "slider", group: "Waves", min: 1, max: 4, step: 1 },
    { key: "waveHeight", label: "Wave Height", type: "slider", group: "Waves", min: 20, max: 70, step: 1, unit: "%" },
    { key: "animate", label: "Animate", type: "boolean", group: "Waves" },
    { key: "speed", label: "Drift Time", type: "slider", group: "Waves", min: 4, max: 40, step: 1, unit: "s", description: "Seconds per loop; higher is calmer." },
    { key: "backgroundColor", label: "Background", type: "color", group: "Appearance" },
    { key: "waveColor", label: "Wave Color", type: "color", group: "Appearance" },
    { key: "textColor", label: "Text Color", type: "color", group: "Appearance" },
    { key: "height", label: "Height", type: "slider", group: "Layout & Spacing", min: 200, max: 640, step: 10, unit: "px" },
    { key: "borderRadius", label: "Border Radius", type: "slider", group: "Shape", min: 0, max: 40, step: 1, unit: "px" },
  ],

  contrastPairs: [{ label: "Text on background", foreground: "textColor", background: "backgroundColor", kind: "large-text" }],

  brand: { backgroundColor: "surface", textColor: "text", waveColor: "primary", borderRadius: "radius" },

  presets: [
    { id: "indigo", name: "Indigo", values: { backgroundColor: "#EEF2FF", waveColor: "#4F46E5", textColor: "#1E1B4B" } },
    { id: "ocean", name: "Ocean", values: { backgroundColor: "#082F49", waveColor: "#38BDF8", textColor: "#F0F9FF", layers: 4 } },
    { id: "sunset", name: "Sunset", values: { backgroundColor: "#FFF7ED", waveColor: "#EA580C", textColor: "#431407", speed: 20 } },
    { id: "calm", name: "Calm", values: { layers: 2, speed: 30, waveHeight: 35 } },
  ],
};
