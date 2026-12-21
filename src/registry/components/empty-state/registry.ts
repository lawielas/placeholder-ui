import { z } from "zod";

import { ICONS } from "../../shared/icons";
import { hexColor, href, iconPath, requiredText } from "../../shared/schema";
import type { ComponentDefinition } from "../../types";

import {
  EmptyState,
  emptyStateDefaults,
  type EmptyStateConfig,
} from "./component";

export const emptyState: ComponentDefinition<EmptyStateConfig> = {
  id: "empty-state",
  name: "Empty State",
  description:
    "Any icon, what's missing and what to do next, for screens with nothing in them yet.",
  category: "elements",
  tags: [
    "empty state",
    "blank slate",
    "no results",
    "zero state",
    "placeholder",
    "onboarding",
    "icon",
    "element",
  ],
  version: "1.0.0",

  dependencies: [],
  styling: "tailwind",
  clientComponent: false,

  component: EmptyState,
  defaults: emptyStateDefaults,

  schema: z
    .object({
      icon: iconPath,
      title: requiredText(60, "Say what's missing; it's the heading."),
      description: z.string().max(200),
      actionLabel: z.string().max(30),
      actionHref: href,
      secondaryLabel: z.string().max(40),
      secondaryHref: href,
      headingLevel: z.enum(["h2", "h3"]),
      variant: z.enum(["dashed", "plain"]),
      backgroundColor: hexColor,
      textColor: hexColor,
      mutedColor: hexColor,
      accentColor: hexColor,
      accentTextColor: hexColor,
      borderColor: hexColor,
      borderRadius: z.number().int().min(0).max(32),
    })
    .strict(),

  controls: [
    { key: "icon", label: "Icon", type: "icon", group: "Content" },
    { key: "title", label: "Title", type: "text", group: "Content" },
    {
      key: "description",
      label: "Description",
      type: "text",
      multiline: true,
      group: "Content",
    },
    {
      key: "actionLabel",
      label: "Main Action",
      type: "text",
      group: "Actions",
      description: "Leave empty to hide.",
    },
    {
      key: "actionHref",
      label: "Main Action Link",
      type: "text",
      group: "Actions",
    },
    {
      key: "secondaryLabel",
      label: "Second Link",
      type: "text",
      group: "Actions",
      description: "Leave empty to hide.",
    },
    {
      key: "secondaryHref",
      label: "Second Link URL",
      type: "text",
      group: "Actions",
    },
    {
      key: "headingLevel",
      label: "Heading Level",
      type: "select",
      group: "Layout",
      description: "Pick the level that fits under your page's headings.",
      options: [
        { label: "H2", value: "h2" },
        { label: "H3", value: "h3" },
      ],
    },
    {
      key: "variant",
      label: "Style",
      type: "select",
      group: "Layout",
      options: [
        { label: "Dashed outline", value: "dashed" },
        { label: "Plain", value: "plain" },
      ],
    },
    {
      key: "backgroundColor",
      label: "Background",
      type: "color",
      group: "Appearance",
    },
    { key: "textColor", label: "Title", type: "color", group: "Appearance" },
    {
      key: "mutedColor",
      label: "Description",
      type: "color",
      group: "Appearance",
    },
    { key: "accentColor", label: "Accent", type: "color", group: "Appearance" },
    {
      key: "accentTextColor",
      label: "Button Text",
      type: "color",
      group: "Appearance",
    },
    {
      key: "borderColor",
      label: "Outline",
      type: "color",
      group: "Appearance",
    },
    {
      key: "borderRadius",
      label: "Corner Radius",
      type: "slider",
      group: "Shape",
      min: 0,
      max: 32,
      step: 1,
      unit: "px",
    },
  ],

  contrastPairs: [
    {
      label: "Title",
      foreground: "textColor",
      background: "backgroundColor",
      kind: "large-text",
    },
    {
      label: "Description",
      foreground: "mutedColor",
      background: "backgroundColor",
    },
    {
      label: "Button text",
      foreground: "accentTextColor",
      background: "accentColor",
    },
    { label: "Link", foreground: "accentColor", background: "backgroundColor" },
    {
      label: "Icon",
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
    accentTextColor: "onPrimary",
    borderColor: "border",
    borderRadius: "radius",
  },

  presets: [
    { id: "inbox", name: "Inbox", values: {} },
    {
      id: "search",
      name: "No results",
      values: {
        icon: ICONS.search,
        title: "No results for “invoices”",
        description: "Check the spelling, or try a shorter search.",
        actionLabel: "",
        secondaryLabel: "Clear search",
        variant: "plain",
      },
    },
    {
      id: "projects",
      name: "First project",
      values: {
        icon: ICONS.folder,
        title: "Create your first project",
        description: "Projects keep your files, people and tasks in one place.",
        actionLabel: "New project",
        secondaryLabel: "",
      },
    },
    {
      group: "Theme",
      id: "light",
      name: "Light",
      values: {
        backgroundColor: emptyStateDefaults.backgroundColor,
        textColor: emptyStateDefaults.textColor,
        mutedColor: emptyStateDefaults.mutedColor,
        accentColor: emptyStateDefaults.accentColor,
        accentTextColor: emptyStateDefaults.accentTextColor,
        borderColor: emptyStateDefaults.borderColor,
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
        accentTextColor: "#1C1917",
        borderColor: "#57534E",
      },
    },
  ],
};
