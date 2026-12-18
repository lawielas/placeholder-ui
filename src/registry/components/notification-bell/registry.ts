import { z } from "zod";

import type { ComponentDefinition } from "../../types";

import { NotificationBell, notificationBellDefaults, type NotificationBellConfig } from "./component";

const hexColor = z.string().regex(/^#[0-9a-fA-F]{6}$/);

export const notificationBell: ComponentDefinition<NotificationBellConfig> = {
  id: "notification-bell",
  name: "Notification Bell",
  description: "A bell with an unread badge that rings when new notifications arrive.",
  category: "feedback",
  tags: ["notification", "bell", "badge", "count", "unread", "inbox", "animated"],
  version: "1.0.0",

  dependencies: [],
  styling: "tailwind",
  clientComponent: true,

  component: NotificationBell,
  defaults: notificationBellDefaults,

  schema: z
    .object({
      label: z.string().trim().min(1, "Screen readers need a name, e.g. Notifications.").max(30),
      count: z.number().int().min(0).max(9999),
      maxCount: z.number().int().min(9).max(999),
      ring: z.boolean(),
      size: z.number().int().min(32).max(64),
      iconColor: hexColor,
      backgroundColor: hexColor,
      borderColor: hexColor,
      badgeColor: hexColor,
      badgeTextColor: hexColor,
    })
    .strict(),

  controls: [
    { key: "label", label: "Label", type: "text", group: "Content", description: "Read with the count, e.g. “Notifications, 3 unread”." },
    { key: "count", label: "Unread Count", type: "number", group: "Content", min: 0, max: 9999, step: 1, description: "Raise it to see the bell ring." },
    { key: "maxCount", label: "Max Shown", type: "number", group: "Content", min: 9, max: 999, step: 1, description: "Above this the badge shows 99+." },
    { key: "ring", label: "Ring on New", type: "boolean", group: "Animation" },
    { key: "iconColor", label: "Icon Color", type: "color", group: "Appearance" },
    { key: "backgroundColor", label: "Background", type: "color", group: "Appearance" },
    { key: "borderColor", label: "Border", type: "color", group: "Appearance" },
    { key: "badgeColor", label: "Badge", type: "color", group: "Appearance" },
    { key: "badgeTextColor", label: "Badge Text", type: "color", group: "Appearance" },
    { key: "size", label: "Size", type: "slider", group: "Layout & Spacing", min: 32, max: 64, step: 1, unit: "px" },
  ],

  contrastPairs: [
    { label: "Badge number", foreground: "badgeTextColor", background: "badgeColor" },
    { label: "Bell icon", foreground: "iconColor", background: "backgroundColor", kind: "graphic" },
  ],

  brand: { backgroundColor: "surface", iconColor: "text", borderColor: "border" },

  presets: [
    { group: "Theme", id: "light", name: "Light", values: { backgroundColor: "#FFFFFF", iconColor: "#1C1917", borderColor: "#D6D3D1", badgeColor: "#DC2626", badgeTextColor: "#FFFFFF" } },
    { group: "Theme", id: "dark", name: "Dark", values: { backgroundColor: "#1C1917", iconColor: "#FAFAF9", borderColor: "#44403C", badgeColor: "#F43F5E", badgeTextColor: "#1C1917" } },
    { id: "violet", name: "Violet badge", values: { badgeColor: "#6D28D9", badgeTextColor: "#FFFFFF" } },
    { id: "busy", name: "Busy inbox", values: { count: 128, maxCount: 99 } },
  ],
};
