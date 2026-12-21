import { z } from "zod";

import { ICONS } from "../../shared/icons";
import { hexColor, iconPath, listOf, requiredText } from "../../shared/schema";
import type { ComponentDefinition } from "../../types";

import { Timeline, timelineDefaults, type TimelineConfig } from "./component";

export const timeline: ComponentDefinition<TimelineConfig> = {
  id: "timeline",
  name: "Timeline",
  description:
    "Events in order with any icon, a time and a note, for activity feeds and changelogs.",
  category: "elements",
  tags: [
    "timeline",
    "activity",
    "feed",
    "history",
    "changelog",
    "events",
    "steps",
    "icons",
    "element",
  ],
  version: "1.0.0",

  dependencies: [],
  styling: "tailwind",
  clientComponent: false,

  component: Timeline,
  defaults: timelineDefaults,

  schema: z
    .object({
      label: requiredText(
        60,
        "Name the timeline, like “Project activity”; screen readers read it.",
      ),
      events: listOf(
        z
          .object({
            icon: iconPath,
            title: requiredText(80, "Say what happened."),
            time: z.string().max(40),
            description: z.string().max(200),
          })
          .strict(),
        1,
        10,
        "event",
      ),
      highlightLatest: z.boolean(),
      backgroundColor: hexColor,
      textColor: hexColor,
      mutedColor: hexColor,
      accentColor: hexColor,
      lineColor: hexColor,
    })
    .strict(),

  controls: [
    {
      key: "label",
      label: "Timeline Name",
      type: "text",
      group: "Content",
      description: "Read by screen readers; not shown.",
    },
    {
      key: "events",
      label: "Events",
      type: "list",
      group: "Events",
      itemLabel: "Event",
      min: 1,
      max: 10,
      fields: [
        { key: "icon", label: "Icon", type: "icon" },
        { key: "title", label: "What happened", type: "text" },
        {
          key: "time",
          label: "When",
          type: "text",
          placeholder: "Today, 9:40",
        },
        { key: "description", label: "Note", type: "textarea" },
      ],
      newItem: {
        icon: ICONS.star,
        title: "Something happened",
        time: "Just now",
        description: "",
      },
    },
    {
      key: "highlightLatest",
      label: "Highlight Latest",
      type: "boolean",
      group: "Appearance",
      description: "Fills the first event's icon.",
    },
    {
      key: "backgroundColor",
      label: "Background",
      type: "color",
      group: "Appearance",
    },
    { key: "textColor", label: "Text", type: "color", group: "Appearance" },
    {
      key: "mutedColor",
      label: "Times and Notes",
      type: "color",
      group: "Appearance",
    },
    { key: "accentColor", label: "Accent", type: "color", group: "Appearance" },
    { key: "lineColor", label: "Line", type: "color", group: "Appearance" },
  ],

  contrastPairs: [
    { label: "Titles", foreground: "textColor", background: "backgroundColor" },
    {
      label: "Times and notes",
      foreground: "mutedColor",
      background: "backgroundColor",
    },
    {
      label: "Icons",
      foreground: "accentColor",
      background: "backgroundColor",
      kind: "graphic",
    },
  ],
  brand: {
    backgroundColor: "surface",
    textColor: "text",
    mutedColor: "muted",
    accentColor: "primary",
    lineColor: "border",
  },

  presets: [
    {
      group: "Examples",
      id: "activity",
      name: "Project activity",
      values: {
        label: timelineDefaults.label,
        events: timelineDefaults.events,
      },
    },
    {
      group: "Examples",
      id: "order",
      name: "Order tracking",
      values: {
        label: "Order #1042",
        events: [
          {
            icon: ICONS.house,
            title: "Delivered",
            time: "Today, 14:12",
            description: "Left with the front desk.",
          },
          {
            icon: ICONS.box,
            title: "Out for delivery",
            time: "Today, 8:03",
            description: "",
          },
          {
            icon: ICONS.creditCard,
            title: "Payment confirmed",
            time: "Mar 2",
            description: "",
          },
          {
            icon: ICONS.shoppingCart,
            title: "Order placed",
            time: "Mar 2",
            description: "3 items, $240.00",
          },
        ],
      },
    },
    {
      group: "Examples",
      id: "security",
      name: "Account security",
      values: {
        label: "Security log",
        events: [
          {
            icon: ICONS.lock,
            title: "Password changed",
            time: "Today, 10:21",
            description: "From Chrome on macOS.",
          },
          {
            icon: ICONS.mail,
            title: "Email address verified",
            time: "Yesterday",
            description: "",
          },
          {
            icon: ICONS.user,
            title: "Account created",
            time: "Feb 12",
            description: "",
          },
        ],
      },
    },
    {
      group: "Theme",
      id: "light",
      name: "Light",
      values: {
        backgroundColor: timelineDefaults.backgroundColor,
        textColor: timelineDefaults.textColor,
        mutedColor: timelineDefaults.mutedColor,
        accentColor: timelineDefaults.accentColor,
        lineColor: timelineDefaults.lineColor,
      },
    },
    {
      group: "Theme",
      id: "dark",
      name: "Dark",
      values: {
        backgroundColor: "#1C1917",
        textColor: "#FAFAF9",
        mutedColor: "#A8A29E",
        accentColor: "#A78BFA",
        lineColor: "#44403C",
      },
    },
    {
      group: "Theme",
      id: "ocean",
      name: "Ocean",
      values: {
        backgroundColor: "#F0F9FF",
        textColor: "#0C4A6E",
        mutedColor: "#075985",
        accentColor: "#0369A1",
        lineColor: "#BAE6FD",
      },
    },
  ],
};
