import { z } from "zod";

import type { ComponentDefinition } from "../../types";

import {
  AnimatedSwitch,
  animatedSwitchDefaults,
  type AnimatedSwitchConfig,
} from "./component";

const hexColor = z.string().regex(/^#[0-9a-fA-F]{6}$/);

export const animatedSwitch: ComponentDefinition<AnimatedSwitchConfig> = {
  id: "animated-switch",
  name: "Animated Switch",
  description:
    "An accessible toggle switch with a springy thumb and keyboard support.",
  category: "forms",
  tags: ["switch", "toggle", "form", "animated"],
  version: "1.0.0",

  dependencies: [],
  styling: "tailwind",
  clientComponent: true,

  component: AnimatedSwitch,
  defaults: animatedSwitchDefaults,

  schema: z
    .object({
      label: z.string().min(1).max(60),
      showLabel: z.boolean(),
      labelPosition: z.enum(["left", "right"]),
      defaultChecked: z.boolean(),
      onColor: hexColor,
      offColor: hexColor,
      thumbColor: hexColor,
      labelColor: hexColor,
      size: z.number().int().min(18).max(44),
      animate: z.boolean(),
      duration: z.number().int().min(100).max(800),
      easing: z.enum(["spring", "smooth", "linear"]),
    })
    .strict(),

  controls: [
    {
      key: "label",
      label: "Label",
      type: "text",
      group: "Content",
      description: "Also used as the accessible name when the label is hidden.",
    },
    { key: "showLabel", label: "Show Label", type: "boolean", group: "Content" },
    {
      key: "labelPosition",
      label: "Label Position",
      type: "select",
      group: "Content",
      options: [
        { label: "Right", value: "right" },
        { label: "Left", value: "left" },
      ],
      visibleWhen: { key: "showLabel", equals: true },
    },
    {
      key: "defaultChecked",
      label: "On by Default",
      type: "boolean",
      group: "Behavior",
    },
    { key: "onColor", label: "On Color", type: "color", group: "Appearance" },
    { key: "offColor", label: "Off Color", type: "color", group: "Appearance" },
    {
      key: "thumbColor",
      label: "Thumb Color",
      type: "color",
      group: "Appearance",
    },
    {
      key: "labelColor",
      label: "Label Color",
      type: "color",
      group: "Appearance",
      visibleWhen: { key: "showLabel", equals: true },
    },
    {
      key: "size",
      label: "Size",
      type: "slider",
      group: "Shape",
      min: 18,
      max: 44,
      step: 1,
      unit: "px",
    },
    { key: "animate", label: "Animate", type: "boolean", group: "Animation" },
    {
      key: "duration",
      label: "Duration",
      type: "slider",
      group: "Animation",
      min: 100,
      max: 800,
      step: 10,
      unit: "ms",
      visibleWhen: { key: "animate", equals: true },
    },
    {
      key: "easing",
      label: "Easing",
      type: "select",
      group: "Animation",
      options: [
        { label: "Spring", value: "spring" },
        { label: "Smooth", value: "smooth" },
        { label: "Linear", value: "linear" },
      ],
      visibleWhen: { key: "animate", equals: true },
    },
  ],

  contrastPairs: [
    { label: "Thumb on the \"on\" track", foreground: "thumbColor", background: "onColor", kind: "graphic" },
  ],

  brand: { onColor: "primary", labelColor: "text" },

  presets: [
    {
      id: "violet",
      name: "Violet",
      values: { onColor: "#6D28D9", offColor: "#D4D4D8" },
    },
    {
      id: "classic",
      name: "Classic",
      values: { onColor: "#16A34A", offColor: "#E4E4E7", easing: "smooth" },
    },
    {
      id: "ocean",
      name: "Ocean",
      values: { onColor: "#0369A1", offColor: "#CBD5E1" },
    },
    {
      id: "mono",
      name: "Mono",
      values: {
        onColor: "#18181B",
        offColor: "#D4D4D8",
        easing: "linear",
        duration: 150,
      },
    },
  ],
};
