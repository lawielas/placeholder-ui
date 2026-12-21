import { z } from "zod";

import { hexColor, listOf, requiredText } from "../../shared/schema";
import type { ComponentDefinition } from "../../types";

import {
  DetailsList,
  detailsListDefaults,
  type DetailsListConfig,
} from "./component";

export const detailsList: ComponentDefinition<DetailsListConfig> = {
  id: "details-list",
  name: "Details List",
  description:
    "Labels and values on a real description list, side by side or stacked, for orders, profiles and settings.",
  category: "elements",
  tags: [
    "description list",
    "details",
    "key value",
    "properties",
    "summary",
    "order",
    "profile",
    "dl",
    "element",
  ],
  version: "1.0.0",

  dependencies: [],
  styling: "tailwind",
  clientComponent: false,

  component: DetailsList,
  defaults: detailsListDefaults,

  schema: z
    .object({
      title: z.string().max(60),
      items: listOf(
        z
          .object({
            term: requiredText(40, "Give this row a label."),
            detail: requiredText(200, "Give this row a value."),
          })
          .strict(),
        1,
        16,
        "row",
      ),
      layout: z.enum(["columns", "stacked"]),
      dividers: z.boolean(),
      backgroundColor: hexColor,
      textColor: hexColor,
      mutedColor: hexColor,
      borderColor: hexColor,
    })
    .strict(),

  controls: [
    {
      key: "title",
      label: "Title",
      type: "text",
      group: "Content",
      description: "Names the list for screen readers. Leave empty to hide.",
    },
    {
      key: "items",
      label: "Rows",
      type: "list",
      group: "Rows",
      itemLabel: "Row",
      min: 1,
      max: 16,
      fields: [
        { key: "term", label: "Label", type: "text" },
        { key: "detail", label: "Value", type: "text" },
      ],
      newItem: { term: "Label", detail: "Value" },
    },
    {
      key: "layout",
      label: "Layout",
      type: "select",
      group: "Layout",
      description: "Columns stack by themselves when there's no room.",
      options: [
        { label: "Side by side", value: "columns" },
        { label: "Stacked", value: "stacked" },
      ],
    },
    { key: "dividers", label: "Dividers", type: "boolean", group: "Layout" },
    {
      key: "backgroundColor",
      label: "Background",
      type: "color",
      group: "Appearance",
    },
    { key: "textColor", label: "Values", type: "color", group: "Appearance" },
    { key: "mutedColor", label: "Labels", type: "color", group: "Appearance" },
    {
      key: "borderColor",
      label: "Dividers",
      type: "color",
      group: "Appearance",
    },
  ],

  contrastPairs: [
    { label: "Values", foreground: "textColor", background: "backgroundColor" },
    {
      label: "Labels",
      foreground: "mutedColor",
      background: "backgroundColor",
    },
  ],
  brand: {
    backgroundColor: "surface",
    textColor: "text",
    mutedColor: "muted",
    borderColor: "border",
  },

  presets: [
    {
      group: "Examples",
      id: "order",
      name: "Order",
      values: {
        title: detailsListDefaults.title,
        items: detailsListDefaults.items,
      },
    },
    {
      group: "Examples",
      id: "profile",
      name: "Profile",
      values: {
        title: "Profile",
        items: [
          { term: "Full name", detail: "Grace Hopper" },
          { term: "Email", detail: "grace@example.com" },
          { term: "Role", detail: "Admin" },
          { term: "Time zone", detail: "Eastern Time (UTC−5)" },
        ],
      },
    },
    {
      group: "Theme",
      id: "light",
      name: "Light",
      values: {
        backgroundColor: detailsListDefaults.backgroundColor,
        textColor: detailsListDefaults.textColor,
        mutedColor: detailsListDefaults.mutedColor,
        borderColor: detailsListDefaults.borderColor,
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
        borderColor: "#44403C",
      },
    },
  ],
};
