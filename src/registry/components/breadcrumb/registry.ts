import { z } from "zod";

import type { ComponentDefinition } from "../../types";

import { Breadcrumb, breadcrumbDefaults, type BreadcrumbConfig } from "./component";

const hexColor = z.string().regex(/^#[0-9a-fA-F]{6}$/);

const commaList = (min: number, max: number) =>
  z
    .string()
    .max(160)
    .refine((value) => {
      const count = value.split(",").filter((item) => item.trim()).length;
      return count >= min && count <= max;
    }, `List ${min} to ${max} items, separated by commas.`);

export const breadcrumb: ComponentDefinition<BreadcrumbConfig> = {
  id: "breadcrumb",
  name: "Breadcrumb",
  description: "A trail of links that shows where the current page sits.",
  category: "navigation",
  tags: ["breadcrumb", "navigation", "trail", "links"],
  version: "1.0.0",

  dependencies: [],
  styling: "tailwind",
  clientComponent: false,

  component: Breadcrumb,
  defaults: breadcrumbDefaults,

  schema: z
    .object({
      labels: commaList(1, 6),
      separator: z.enum(["slash", "chevron", "dot"]),
      showHomeIcon: z.boolean(),
      textColor: hexColor,
      currentColor: hexColor,
      hoverColor: hexColor,
      fontSize: z.number().int().min(12).max(18),
      gap: z.number().int().min(4).max(16),
    })
    .strict(),

  controls: [
    {
      key: "labels",
      label: "Items",
      type: "text",
      group: "Content",
      description: "Comma-separated. The last item is the current page.",
    },
    {
      key: "separator",
      label: "Separator",
      type: "select",
      group: "Content",
      options: [
        { label: "Chevron", value: "chevron" },
        { label: "Slash", value: "slash" },
        { label: "Dot", value: "dot" },
      ],
    },
    { key: "showHomeIcon", label: "Home Icon", type: "boolean", group: "Content" },
    { key: "textColor", label: "Link Color", type: "color", group: "Appearance" },
    { key: "currentColor", label: "Current Page Color", type: "color", group: "Appearance" },
    { key: "hoverColor", label: "Hover Color", type: "color", group: "Appearance" },
    { key: "fontSize", label: "Font Size", type: "slider", group: "Typography", min: 12, max: 18, step: 1, unit: "px" },
    { key: "gap", label: "Spacing", type: "slider", group: "Layout & Spacing", min: 4, max: 16, step: 1, unit: "px" },
  ],

  brand: { textColor: "muted", currentColor: "text", hoverColor: "primary" },

  presets: [
    { id: "default", name: "Default", values: { separator: "chevron", textColor: "#6B6866", currentColor: "#0C0A09", hoverColor: "#6D28D9" } },
    { id: "minimal", name: "Minimal", values: { separator: "slash", showHomeIcon: false, textColor: "#A8A29E", currentColor: "#44403C" } },
    { id: "ocean", name: "Ocean", values: { separator: "dot", textColor: "#64748B", currentColor: "#0369A1", hoverColor: "#0369A1" } },
  ],
};
