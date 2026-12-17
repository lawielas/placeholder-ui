import { z } from "zod";

import type { ComponentDefinition } from "../../types";

import { Avatar, avatarDefaults, type AvatarConfig } from "./component";

const hexColor = z.string().regex(/^#[0-9a-fA-F]{6}$/);

export const avatar: ComponentDefinition<AvatarConfig> = {
  id: "avatar",
  name: "Avatar",
  description: "A photo or initials with an optional online, away or busy status.",
  category: "elements",
  tags: ["avatar", "profile", "user", "initials", "presence", "status", "photo", "element"],
  version: "1.0.0",

  dependencies: [],
  styling: "tailwind",
  clientComponent: true,

  component: Avatar,
  defaults: avatarDefaults,

  schema: z
    .object({
      name: z.string().trim().min(1, "The avatar needs a name for screen readers.").max(60),
      image: z
        .string()
        .max(500)
        .refine((value) => value === "" || /^https:\/\/[^\s"'<>]+$/.test(value) || /^\/[^\s"'<>]*$/.test(value), "Use an https:// URL or a path like /people/ada.jpg, or leave empty for initials."),
      status: z.enum(["none", "online", "away", "busy", "offline"]),
      size: z.number().int().min(24).max(128),
      shape: z.enum(["circle", "rounded"]),
      backgroundColor: hexColor,
      textColor: hexColor,
      ringColor: hexColor,
    })
    .strict(),

  controls: [
    { key: "name", label: "Name", type: "text", group: "Content", description: "Used for the initials and read by screen readers." },
    { key: "image", label: "Photo URL", type: "text", group: "Content", description: "Leave empty to show initials." },
    {
      key: "status",
      label: "Status",
      type: "select",
      group: "Content",
      options: [
        { label: "None", value: "none" },
        { label: "Online", value: "online" },
        { label: "Away", value: "away" },
        { label: "Busy", value: "busy" },
        { label: "Offline", value: "offline" },
      ],
    },
    { key: "backgroundColor", label: "Initials Background", type: "color", group: "Appearance" },
    { key: "textColor", label: "Initials Color", type: "color", group: "Appearance" },
    { key: "ringColor", label: "Status Ring", type: "color", group: "Appearance", description: "Match your page background." },
    { key: "size", label: "Size", type: "slider", group: "Layout & Spacing", min: 24, max: 128, step: 1, unit: "px" },
    {
      key: "shape",
      label: "Shape",
      type: "select",
      group: "Shape",
      options: [
        { label: "Circle", value: "circle" },
        { label: "Rounded square", value: "rounded" },
      ],
    },
  ],

  contrastPairs: [{ label: "Initials", foreground: "textColor", background: "backgroundColor", kind: "large-text" }],

  presets: [
    { id: "violet", name: "Violet", values: { backgroundColor: "#EDE9FE", textColor: "#4C1D95", status: "online" } },
    { id: "ink", name: "Ink", values: { backgroundColor: "#1C1917", textColor: "#FAFAF9", status: "busy", shape: "rounded" } },
    { id: "ocean", name: "Ocean", values: { backgroundColor: "#E0F2FE", textColor: "#075985", status: "away", name: "Grace Hopper" } },
    { id: "large", name: "Large", values: { size: 96, status: "none" } },
  ],
};
