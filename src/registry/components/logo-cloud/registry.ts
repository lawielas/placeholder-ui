import { z } from "zod";

import { ICONS } from "../../shared/icons";
import { hexColor, href, iconPath, listOf, requiredText } from "../../shared/schema";
import { radiusControl } from "../../shared/blocks";
import type { ComponentDefinition } from "../../types";

import { LogoCloud, logoCloudDefaults, type LogoCloudConfig } from "./component";

export const logoCloud: ComponentDefinition<LogoCloudConfig> = {
  id: "logo-cloud",
  name: "Logo Cloud",
  description: "Customer or partner logos in one quiet color, in a row or a ruled grid.",
  category: "blocks",
  tags: ["logos", "customers", "partners", "trusted by", "social proof", "section", "block", "landing page"],
  layout: "block",
  schema: z
    .object({
      logos: listOf(
        z.object({ name: requiredText(30, "Name this company."), icon: iconPath, href: z.union([z.literal(""), href]) }).strict(),
        2,
        12,
        "logo",
      ),
      borderRadius: z.number().int().min(0).max(28),
      title: z.string().max(80),
      layout: z.enum(["row", "grid"]),
      backgroundColor: hexColor,
      logoColor: hexColor,
      mutedColor: hexColor,
      borderColor: hexColor,
    })
    .strict(),
  controls: [
    { key: "title", label: "Title", group: "Content", type: "text" },
    {
      key: "logos",
      label: "Logos",
      type: "list",
      group: "Content",
      itemLabel: "Logo",
      min: 2,
      max: 12,
      fields: [
        { key: "name", label: "Name", type: "text" },
        { key: "icon", label: "Icon", type: "icon" },
        { key: "href", label: "Link", type: "text", description: "Optional." },
      ],
      newItem: { name: "Rocketry", icon: ICONS.rocket, href: "" },
      description: "In your app, give a logo a src to show a real image.",
    },
    {
      key: "layout",
      label: "Layout",
      group: "Layout",
      type: "select",
      options: [
        { label: "Row", value: "row" },
        { label: "Grid", value: "grid" },
      ],
    },
    { key: "backgroundColor", label: "Background", group: "Appearance", type: "color" },
    { key: "logoColor", label: "Logos", group: "Appearance", type: "color" },
    { key: "mutedColor", label: "Title", group: "Appearance", type: "color" },
    { key: "borderColor", label: "Lines", group: "Appearance", type: "color" },
    radiusControl,
  ],
  contrastPairs: [
    { label: "Logos", foreground: "logoColor", background: "backgroundColor" },
    { label: "Title", foreground: "mutedColor", background: "backgroundColor" },
  ],
  brand: { backgroundColor: "surface", logoColor: "muted", mutedColor: "muted", borderColor: "border", borderRadius: "radius" },
  presets: [
    { id: "row", name: "Row", values: { layout: "row" } },
    { id: "grid", name: "Grid", values: { layout: "grid" } },
    {
      group: "Theme",
      id: "light",
      name: "Light",
      values: { backgroundColor: "#FFFFFF", logoColor: "#57534E", mutedColor: "#57534E", borderColor: "#E7E5E4" },
    },
    {
      group: "Theme",
      id: "dark",
      name: "Dark",
      values: { backgroundColor: "#0C0A09", logoColor: "#D6D3D1", mutedColor: "#A8A29E", borderColor: "#292524" },
    },
  ],

  version: "1.0.0",
  dependencies: [],
  styling: "tailwind",
  clientComponent: false,
  component: LogoCloud,
  defaults: logoCloudDefaults,
};
