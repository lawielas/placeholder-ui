import { z } from "zod";

import type { ComponentDefinition } from "../../types";

import { Loader, loaderDefaults, type LoaderConfig } from "./component";

const hexColor = z.string().regex(/^#[0-9a-fA-F]{6}$/);

export const loader: ComponentDefinition<LoaderConfig> = {
  id: "loader",
  name: "Loader",
  description: "Five loading styles in one: spinner, dots, pulse, orbit and ping. Pure CSS.",
  category: "feedback",
  tags: ["loader", "spinner", "loading", "dots", "busy", "animated", "creative"],
  version: "1.0.0",

  dependencies: [],
  styling: "tailwind",
  clientComponent: false,

  component: Loader,
  defaults: loaderDefaults,

  schema: z
    .object({
      variant: z.enum(["spinner", "dots", "pulse", "orbit", "ping"]),
      label: z.string().min(1).max(40),
      color: hexColor,
      secondaryColor: hexColor,
      size: z.number().int().min(16).max(120),
      speed: z.number().int().min(400).max(3000),
      showLabel: z.boolean(),
      labelColor: hexColor,
    })
    .strict(),

  controls: [
    {
      key: "variant",
      label: "Style",
      type: "select",
      group: "Content",
      options: [
        { label: "Orbit", value: "orbit" },
        { label: "Spinner", value: "spinner" },
        { label: "Bouncing dots", value: "dots" },
        { label: "Pulse bars", value: "pulse" },
        { label: "Ping", value: "ping" },
      ],
    },
    { key: "label", label: "Label", type: "text", group: "Content", description: "Read by screen readers even when hidden." },
    { key: "showLabel", label: "Show Label", type: "boolean", group: "Content" },
    { key: "color", label: "Primary Color", type: "color", group: "Appearance" },
    { key: "secondaryColor", label: "Secondary Color", type: "color", group: "Appearance" },
    { key: "labelColor", label: "Label Color", type: "color", group: "Appearance", visibleWhen: { key: "showLabel", equals: true } },
    { key: "size", label: "Size", type: "slider", group: "Shape", min: 16, max: 120, step: 2, unit: "px" },
    { key: "speed", label: "Cycle Duration", type: "slider", group: "Animation", min: 400, max: 3000, step: 50, unit: "ms" },
  ],

  presets: [
    { id: "orbit", name: "Orbit", values: { variant: "orbit", color: "#7C3AED", secondaryColor: "#F472B6" } },
    { id: "classic", name: "Classic spinner", values: { variant: "spinner", color: "#0C0A09", secondaryColor: "#A8A29E" } },
    { id: "dots", name: "Bouncy dots", values: { variant: "dots", color: "#0EA5E9", secondaryColor: "#6366F1", speed: 900 } },
    { id: "radar", name: "Radar", values: { variant: "ping", color: "#15803D", secondaryColor: "#4ADE80", size: 56 } },
  ],
};
