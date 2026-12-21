import { z } from "zod";

import { hexColor, listOf, requiredText } from "../../shared/schema";
import type { ComponentDefinition } from "../../types";

import {
  AvatarGroup,
  avatarGroupDefaults,
  type AvatarGroupConfig,
} from "./component";

export const avatarGroup: ComponentDefinition<AvatarGroupConfig> = {
  id: "avatar-group",
  name: "Avatar Group",
  description:
    "Overlapping avatars with a +3 that still names everyone for screen readers.",
  category: "elements",
  tags: [
    "avatar",
    "group",
    "stack",
    "team",
    "people",
    "members",
    "initials",
    "element",
  ],
  version: "1.0.0",

  dependencies: [],
  styling: "tailwind",
  clientComponent: false,

  component: AvatarGroup,
  defaults: avatarGroupDefaults,

  schema: z
    .object({
      label: requiredText(
        60,
        "Name the group, like “Design team”; screen readers read it.",
      ),
      people: listOf(
        requiredText(60, "Give this person a name."),
        1,
        20,
        "person",
      ),
      max: z.number().int().min(1).max(10),
      size: z.number().int().min(24).max(72),
      overlap: z.number().int().min(0).max(40),
      colorful: z.boolean(),
      backgroundColor: hexColor,
      textColor: hexColor,
      ringColor: hexColor,
    })
    .strict(),

  controls: [
    {
      key: "label",
      label: "Group Name",
      type: "text",
      group: "Content",
      description: "Read by screen readers before the names.",
    },
    {
      key: "people",
      label: "People",
      type: "list",
      group: "Content",
      itemLabel: "Person",
      min: 1,
      max: 20,
      newItem: "New Person",
    },
    {
      key: "max",
      label: "Show Up To",
      type: "slider",
      group: "Layout & Spacing",
      min: 1,
      max: 10,
      step: 1,
      description: "The rest become “+N”.",
    },
    {
      key: "size",
      label: "Size",
      type: "slider",
      group: "Layout & Spacing",
      min: 24,
      max: 72,
      step: 1,
      unit: "px",
    },
    {
      key: "overlap",
      label: "Overlap",
      type: "slider",
      group: "Layout & Spacing",
      min: 0,
      max: 40,
      step: 1,
      unit: "%",
    },
    {
      key: "colorful",
      label: "A Color Per Person",
      type: "boolean",
      group: "Appearance",
      description: "Accessible tints, the same for each name every time.",
    },
    {
      key: "backgroundColor",
      label: "Background",
      type: "color",
      group: "Appearance",
      description: "For “+N”, and everyone when colors are off.",
    },
    { key: "textColor", label: "Initials", type: "color", group: "Appearance" },
    {
      key: "ringColor",
      label: "Ring",
      type: "color",
      group: "Appearance",
      description: "Match your page background.",
    },
  ],

  contrastPairs: [
    {
      label: "Initials and +N",
      foreground: "textColor",
      background: "backgroundColor",
    },
  ],
  brand: { ringColor: "surface" },

  presets: [
    {
      group: "Colors",
      id: "colorful",
      name: "A color each",
      values: { colorful: true },
    },
    {
      group: "Colors",
      id: "mono",
      name: "One color",
      values: { colorful: false },
    },
    { group: "Style", id: "stacked", name: "Overlapping", values: {} },
    {
      group: "Style",
      id: "spaced",
      name: "Spaced out",
      values: { overlap: 0, size: 36 },
    },
    {
      group: "Theme",
      id: "light",
      name: "Light",
      values: {
        colorful: avatarGroupDefaults.colorful,
        backgroundColor: avatarGroupDefaults.backgroundColor,
        textColor: avatarGroupDefaults.textColor,
        ringColor: avatarGroupDefaults.ringColor,
      },
    },
    {
      group: "Theme",
      id: "dark",
      name: "Dark",
      values: {
        colorful: false,
        backgroundColor: "#292524",
        textColor: "#FAFAF9",
        ringColor: "#0C0A09",
      },
    },
  ],
};
