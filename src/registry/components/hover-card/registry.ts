import { z } from "zod";

import { hexColor, href, requiredText } from "../../shared/schema";
import type { ComponentDefinition } from "../../types";

import { HoverCard, hoverCardDefaults, type HoverCardConfig } from "./component";

export const hoverCard: ComponentDefinition<HoverCardConfig> = {
  id: "hover-card",
  name: "Hover Card",
  description: "A profile link that previews the person on hover or focus. It stays while you move onto it and hides with Escape.",
  category: "overlays",
  tags: ["hover card", "preview", "profile", "mention", "popover", "tooltip", "overlay", "user"],
  version: "1.0.0",
  stage: "overlay",

  dependencies: [],
  styling: "tailwind",
  clientComponent: true,

  component: HoverCard,
  defaults: hoverCardDefaults,

  schema: z
    .object({
      leadText: z.string().max(60),
      name: requiredText(40, "Add a name."),
      handle: z
        .string()
        .trim()
        .min(1, "Add a handle.")
        .max(24)
        .regex(/^[A-Za-z0-9_.-]+$/, "Letters, numbers, dots, dashes and underscores only."),
      href,
      bio: z.string().max(160),
      following: z.string().max(8),
      followers: z.string().max(8),
      openDelay: z.number().int().min(0).max(1200),
      closeDelay: z.number().int().min(0).max(1000),
      side: z.enum(["bottom", "top"]),
      surfaceColor: hexColor,
      textColor: hexColor,
      mutedColor: hexColor,
      linkColor: hexColor,
      avatarColor: hexColor,
      onAvatarColor: hexColor,
      borderColor: hexColor,
      borderRadius: z.number().int().min(0).max(24),
    })
    .strict(),

  controls: [
    { key: "leadText", label: "Text Before", type: "text", group: "Content" },
    { key: "name", label: "Name", type: "text", group: "Content" },
    { key: "handle", label: "Handle", type: "text", group: "Content", description: "Without the @." },
    { key: "href", label: "Profile Link", type: "text", group: "Content", description: "Starts with /, #, https:// or mailto:." },
    { key: "bio", label: "Bio", type: "text", group: "Content", description: "Empty hides it." },
    { key: "following", label: "Following", type: "text", group: "Content", description: "Empty hides it." },
    { key: "followers", label: "Followers", type: "text", group: "Content", description: "Empty hides it." },
    { key: "openDelay", label: "Open Delay", type: "slider", group: "Behavior", min: 0, max: 1200, step: 50, unit: "ms", description: "So it doesn't flash as the pointer passes over." },
    { key: "closeDelay", label: "Close Delay", type: "slider", group: "Behavior", min: 0, max: 1000, step: 50, unit: "ms", description: "Time to move the pointer onto the card." },
    {
      key: "side",
      label: "Opens",
      type: "select",
      group: "Behavior",
      options: [
        { label: "Below", value: "bottom" },
        { label: "Above", value: "top" },
      ],
    },
    { key: "surfaceColor", label: "Card Color", type: "color", group: "Appearance" },
    { key: "textColor", label: "Text Color", type: "color", group: "Appearance" },
    { key: "mutedColor", label: "Muted Color", type: "color", group: "Appearance" },
    { key: "linkColor", label: "Link Color", type: "color", group: "Appearance" },
    { key: "avatarColor", label: "Avatar Color", type: "color", group: "Appearance" },
    { key: "onAvatarColor", label: "Initials Color", type: "color", group: "Appearance" },
    { key: "borderColor", label: "Border", type: "color", group: "Appearance" },
    { key: "borderRadius", label: "Border Radius", type: "slider", group: "Shape", min: 0, max: 24, step: 1, unit: "px" },
  ],

  contrastPairs: [
    { label: "Name and bio", foreground: "textColor", background: "surfaceColor" },
    { label: "Handle and counts", foreground: "mutedColor", background: "surfaceColor" },
    { label: "Link", foreground: "linkColor", background: "surfaceColor" },
    { label: "Initials", foreground: "onAvatarColor", background: "avatarColor", kind: "large-text" },
  ],

  brand: {
    surfaceColor: "surface",
    textColor: "text",
    mutedColor: "muted",
    linkColor: "primary",
    borderColor: "border",
    borderRadius: "radius",
  },

  presets: [
    {
      group: "Theme",
      id: "light",
      name: "Light",
      values: { surfaceColor: "#FFFFFF", textColor: "#111827", mutedColor: "#4B5563", linkColor: "#1D4ED8", avatarColor: "#F59E0B", onAvatarColor: "#1F2937", borderColor: "#E5E7EB" },
    },
    {
      group: "Theme",
      id: "dark",
      name: "Dark",
      values: { surfaceColor: "#111827", textColor: "#F9FAFB", mutedColor: "#9CA3AF", linkColor: "#93C5FD", avatarColor: "#FBBF24", onAvatarColor: "#1F2937", borderColor: "#1F2937" },
    },
  ],
};
