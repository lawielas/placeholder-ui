import { z } from "zod";

import type { ComponentDefinition } from "../../types";

import {
  SkeletonLoader,
  skeletonLoaderDefaults,
  type SkeletonLoaderConfig,
} from "./component";

const hexColor = z.string().regex(/^#[0-9a-fA-F]{6}$/);

export const skeletonLoader: ComponentDefinition<SkeletonLoaderConfig> = {
  id: "skeleton-loader",
  name: "Skeleton Loader",
  description: "A pulsing placeholder that holds space while content loads.",
  category: "feedback",
  tags: ["skeleton", "loading", "placeholder", "shimmer"],
  version: "1.0.0",

  dependencies: [],
  styling: "tailwind",
  clientComponent: false,

  component: SkeletonLoader,
  defaults: skeletonLoaderDefaults,

  schema: z
    .object({
      lines: z.number().int().min(1).max(6),
      showAvatar: z.boolean(),
      avatarShape: z.enum(["circle", "square"]),
      animate: z.boolean(),
      baseColor: hexColor,
      backgroundColor: hexColor,
      borderRadius: z.number().int().min(0).max(16),
      gap: z.number().int().min(4).max(20),
      width: z.number().int().min(200).max(520),
      label: z.string().min(1).max(40),
    })
    .strict(),

  controls: [
    { key: "lines", label: "Text Lines", type: "slider", group: "Content", min: 1, max: 6, step: 1 },
    { key: "showAvatar", label: "Show Avatar", type: "boolean", group: "Content" },
    {
      key: "avatarShape",
      label: "Avatar Shape",
      type: "select",
      group: "Content",
      options: [
        { label: "Circle", value: "circle" },
        { label: "Square", value: "square" },
      ],
      visibleWhen: { key: "showAvatar", equals: true },
    },
    { key: "animate", label: "Pulse", type: "boolean", group: "Animation" },
    { key: "baseColor", label: "Placeholder Color", type: "color", group: "Appearance" },
    { key: "backgroundColor", label: "Background", type: "color", group: "Appearance" },
    { key: "borderRadius", label: "Border Radius", type: "slider", group: "Shape", min: 0, max: 16, step: 1, unit: "px" },
    { key: "gap", label: "Line Gap", type: "slider", group: "Layout & Spacing", min: 4, max: 20, step: 1, unit: "px" },
    { key: "width", label: "Max Width", type: "slider", group: "Layout & Spacing", min: 200, max: 520, step: 10, unit: "px" },
    { key: "label", label: "Screen Reader Label", type: "text", group: "Accessibility" },
  ],

  brand: { backgroundColor: "surface", borderRadius: "radius" },

  presets: [
    { group: "Theme", id: "light", name: "Light", values: { baseColor: "#E7E5E4", backgroundColor: "#FFFFFF" } },
    { group: "Theme", id: "dark", name: "Dark", values: { baseColor: "#27272A", backgroundColor: "#09090B" } },
    { id: "violet", name: "Violet", values: { baseColor: "#DDD6FE", backgroundColor: "#F5F3FF" } },
    { id: "text-only", name: "Text only", values: { showAvatar: false, lines: 4 } },
  ],
};
