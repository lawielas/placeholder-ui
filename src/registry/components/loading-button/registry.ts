import { z } from "zod";

import type { ComponentDefinition } from "../../types";

import {
  LoadingButton,
  loadingButtonDefaults,
  type LoadingButtonConfig,
} from "./component";

const hexColor = z.string().regex(/^#[0-9a-fA-F]{6}$/);

export const loadingButton: ComponentDefinition<LoadingButtonConfig> = {
  id: "loading-button",
  name: "Loading Button",
  description: "A button with a built-in spinner that keeps focus and announces progress.",
  category: "buttons",
  tags: ["button", "loading", "spinner", "submit", "async"],
  version: "1.0.0",

  dependencies: [],
  styling: "tailwind",
  clientComponent: true,

  component: LoadingButton,
  defaults: loadingButtonDefaults,

  schema: z
    .object({
      label: z.string().min(1).max(40),
      loadingLabel: z.string().min(1).max(40),
      loading: z.boolean(),
      loadOnClick: z.boolean(),
      duration: z.number().int().min(1).max(10),
      spinnerPosition: z.enum(["start", "end", "replace"]),
      backgroundColor: hexColor,
      textColor: hexColor,
      borderRadius: z.number().int().min(0).max(24),
      paddingX: z.number().int().min(12).max(48),
      paddingY: z.number().int().min(6).max(20),
      fontSize: z.number().int().min(12).max(20),
    })
    .strict(),

  controls: [
    { key: "label", label: "Button Text", type: "text", group: "Content" },
    {
      key: "loadingLabel",
      label: "Loading Text",
      type: "text",
      group: "Content",
      description: "Shown next to the spinner and announced to screen readers.",
    },
    {
      key: "loading",
      label: "Always Loading",
      type: "boolean",
      group: "Behavior",
      description: "Forces the loading state. In your app, pass loading={isSaving}.",
    },
    {
      key: "loadOnClick",
      label: "Load on Click",
      type: "boolean",
      group: "Behavior",
      description: "Clicking shows the loading state. If onClick returns a Promise, it lasts until that settles.",
    },
    {
      key: "duration",
      label: "Loading Duration",
      type: "slider",
      group: "Behavior",
      min: 1,
      max: 10,
      step: 1,
      unit: "s",
      visibleWhen: { key: "loadOnClick", equals: true },
    },
    {
      key: "spinnerPosition",
      label: "Spinner Position",
      type: "select",
      group: "Behavior",
      options: [
        { label: "Before text", value: "start" },
        { label: "After text", value: "end" },
        { label: "Replace text", value: "replace" },
      ],
    },
    { key: "backgroundColor", label: "Background", type: "color", group: "Appearance" },
    { key: "textColor", label: "Text Color", type: "color", group: "Appearance" },
    { key: "borderRadius", label: "Border Radius", type: "slider", group: "Shape", min: 0, max: 24, step: 1, unit: "px" },
    { key: "paddingX", label: "Horizontal Padding", type: "slider", group: "Layout & Spacing", min: 12, max: 48, step: 1, unit: "px" },
    { key: "paddingY", label: "Vertical Padding", type: "slider", group: "Layout & Spacing", min: 6, max: 20, step: 1, unit: "px" },
    { key: "fontSize", label: "Font Size", type: "slider", group: "Typography", min: 12, max: 20, step: 1, unit: "px" },
  ],

  contrastPairs: [
    { label: "Text on button", foreground: "textColor", background: "backgroundColor" },
  ],

  brand: { backgroundColor: "primary", textColor: "onPrimary", borderRadius: "radius" },

  presets: [
    { id: "violet", name: "Violet", values: { backgroundColor: "#6D28D9", textColor: "#FFFFFF" } },
    { id: "loading", name: "Loading", values: { loading: true } },
    { id: "ink", name: "Ink", values: { backgroundColor: "#0C0A09", textColor: "#FFFFFF" } },
    { id: "emerald", name: "Emerald", values: { backgroundColor: "#047857", textColor: "#FFFFFF", label: "Confirm order", loadingLabel: "Placing order…" } },
  ],
};
