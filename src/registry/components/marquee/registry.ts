import { z } from "zod";

import type { ComponentDefinition } from "../../types";

import { Marquee, marqueeDefaults, type MarqueeConfig } from "./component";

const hexColor = z.string().regex(/^#[0-9a-fA-F]{6}$/);

export const marquee: ComponentDefinition<MarqueeConfig> = {
  id: "marquee",
  name: "Marquee",
  description: "An endless scrolling strip of text with a pause button.",
  category: "text",
  tags: ["marquee", "ticker", "scroll", "infinite", "logos", "animated", "creative"],
  version: "1.0.0",

  dependencies: [],
  styling: "tailwind",
  clientComponent: true,

  component: Marquee,
  defaults: marqueeDefaults,

  schema: z
    .object({
      items: z
        .string()
        .max(240)
        .refine((value) => {
          const count = value.split(",").filter((item) => item.trim()).length;
          return count >= 2 && count <= 12;
        }, "List 2 to 12 items, separated by commas."),
      separator: z.enum(["dot", "star", "slash", "none"]),
      direction: z.enum(["left", "right"]),
      speed: z.number().int().min(10).max(250),
      pauseOnHover: z.boolean(),
      showPauseButton: z.boolean(),
      fadeEdges: z.boolean(),
      textColor: hexColor,
      separatorColor: hexColor,
      fontSize: z.number().int().min(12).max(80),
      gap: z.number().int().min(8).max(80),
    })
    .strict(),

  controls: [
    { key: "items", label: "Items", type: "text", group: "Content", multiline: true, description: "Comma-separated. In your app, pass itemNodes for logos or links." },
    {
      key: "separator",
      label: "Separator",
      type: "select",
      group: "Content",
      options: [
        { label: "Star ✦", value: "star" },
        { label: "Dot •", value: "dot" },
        { label: "Slash /", value: "slash" },
        { label: "None", value: "none" },
      ],
    },
    { key: "speed", label: "Speed", type: "slider", group: "Animation", min: 10, max: 250, step: 5, unit: "px/s" },
    {
      key: "direction",
      label: "Direction",
      type: "select",
      group: "Animation",
      options: [
        { label: "Left", value: "left" },
        { label: "Right", value: "right" },
      ],
    },
    { key: "pauseOnHover", label: "Pause on Hover", type: "boolean", group: "Behavior" },
    { key: "showPauseButton", label: "Pause Button", type: "boolean", group: "Behavior", description: "Recommended: WCAG asks for a way to stop motion longer than 5 seconds." },
    { key: "fadeEdges", label: "Fade Edges", type: "boolean", group: "Appearance" },
    { key: "textColor", label: "Text Color", type: "color", group: "Appearance" },
    { key: "separatorColor", label: "Separator Color", type: "color", group: "Appearance" },
    { key: "fontSize", label: "Font Size", type: "slider", group: "Typography", min: 12, max: 80, step: 1, unit: "px" },
    { key: "gap", label: "Spacing", type: "slider", group: "Layout & Spacing", min: 8, max: 80, step: 1, unit: "px" },
  ],

  brand: { textColor: "text" },

  presets: [
    { id: "tech", name: "Tech stack", values: { separator: "star", separatorColor: "#7C3AED", fontSize: 32 } },
    { id: "headline", name: "Big headline", values: { items: "Design, Build, Ship, Repeat", fontSize: 72, separator: "slash", separatorColor: "#A8A29E", speed: 90 } },
    { id: "ticker", name: "Ticker", values: { items: "BTC +2.4%, ETH +1.1%, SOL −0.8%, ADA +0.3%, DOT +1.9%", fontSize: 16, separator: "dot", speed: 40, separatorColor: "#16A34A" } },
  ],
};
