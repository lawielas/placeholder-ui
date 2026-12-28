import { z } from "zod";

import {
  blockBrand,
  blockColorControls,
  blockColorSchema,
  blockContrastPairs,
  headingLevel,
  radiusControl,
  themePresets,
  titleLevelControl,
} from "../../shared/blocks";
import { ICONS } from "../../shared/icons";
import { hexColor, href, iconPath, listOf, requiredText } from "../../shared/schema";
import type { ComponentDefinition } from "../../types";

import { NotFoundPage, notFoundPageDefaults, type NotFoundPageConfig } from "./component";

export const notFoundPage: ComponentDefinition<NotFoundPageConfig> = {
  id: "not-found-page",
  name: "Not Found Page",
  description: "A 404 page that helps: plain words, a search that works without JavaScript, and good places to go next.",
  category: "blocks",
  tags: ["404", "not found", "error page", "missing", "search", "section", "block", "page"],
  layout: "block",
  schema: z
    .object({
      links: listOf(
        z.object({ icon: iconPath, label: requiredText(40, "Name this link."), text: z.string().max(80), href }).strict(),
        0,
        6,
        "link",
      ),
      headingLevel,
      ...blockColorSchema,
      borderRadius: z.number().int().min(0).max(28),
      code: z.string().max(10),
      title: requiredText(80),
      text: z.string().max(200),
      showSearch: z.boolean(),
      searchLabel: requiredText(40),
      searchAction: href,
      accentTextColor: hexColor,
    })
    .strict(),
  controls: [
    { key: "code", label: "Code", group: "Content", type: "text", description: "Leave empty to hide it." },
    { key: "title", label: "Title", group: "Content", type: "text" },
    { key: "text", label: "Text", group: "Content", type: "text", multiline: true },
    { key: "showSearch", label: "Search", group: "Search", type: "boolean" },
    { key: "searchLabel", label: "Search Label", group: "Search", type: "text" },
    { key: "searchAction", label: "Search Page", group: "Search", type: "text", description: "Gets the words as ?q=\u2026" },
    {
      key: "links",
      label: "Links",
      type: "list",
      group: "Content",
      itemLabel: "Link",
      min: 0,
      max: 6,
      fields: [
        { key: "icon", label: "Icon", type: "icon" },
        { key: "label", label: "Label", type: "text" },
        { key: "text", label: "Text", type: "text" },
        { key: "href", label: "Link", type: "text" },
      ],
      newItem: { icon: ICONS.star, label: "What's new", text: "", href: "/new" },
    },
    titleLevelControl,
    ...blockColorControls,
    { key: "accentTextColor", label: "On Accent", group: "Appearance", type: "color" },
    radiusControl,
  ],
  contrastPairs: [...blockContrastPairs, { label: "Button text", foreground: "accentTextColor", background: "accentColor" }],
  brand: { ...blockBrand, accentTextColor: "onPrimary", borderRadius: "radius" },
  presets: [
    {
      id: "missing",
      name: "Not found",
      values: { code: "404", title: "We can't find that page", text: "The link may be old, or the address mistyped. These might help:" },
    },
    {
      id: "error",
      name: "Server error",
      values: {
        code: "500",
        title: "Something broke on our side",
        text: "We've been told about it. Try again in a minute, or go somewhere else for now:",
      },
    },
    ...themePresets({ accentTextColor: "#FFFFFF" }, { accentTextColor: "#1C1917" }),
  ],

  version: "1.0.0",
  dependencies: [],
  styling: "tailwind",
  clientComponent: false,
  component: NotFoundPage,
  defaults: notFoundPageDefaults,
};
