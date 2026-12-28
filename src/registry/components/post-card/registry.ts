import { z } from "zod";

import { hexColor, href, LOGO_MAX_BYTES, LOGO_TYPES, logoImage, requiredText } from "../../shared/schema";
import type { ComponentDefinition } from "../../types";

import { PostCard, postCardDefaults, type PostCardConfig } from "./component";

export const postCard: ComponentDefinition<PostCardConfig> = {
  id: "post-card",
  name: "Post Card",
  description: "A preview of an article with a cover, date and reading time. One short link, clickable anywhere.",
  category: "cards",
  tags: ["blog", "post", "article", "news", "content", "cover", "card"],
  schema: z
    .object({
      image: logoImage,
      date: z.iso.date("Write the date as 2026-03-04."),
      category: z.string().max(30),
      title: requiredText(100),
      excerpt: z.string().max(240),
      author: z.string().max(50),
      minutes: z.number().int().min(0).max(60),
      href: href,
      layout: z.enum(["stacked", "beside"]),
      width: z.number().int().min(260).max(640),
      surfaceColor: hexColor,
      textColor: hexColor,
      mutedColor: hexColor,
      accentColor: hexColor,
      borderColor: hexColor,
      borderRadius: z.number().int().min(0).max(28),
    })
    .strict(),
  controls: [
    {
      key: "image",
      label: "Cover",
      type: "image",
      group: "Content",
      accept: LOGO_TYPES,
      maxBytes: LOGO_MAX_BYTES,
      description: "A small file for the preview. In your app, pass the image's address.",
    },
    { key: "category", label: "Category", group: "Content", type: "text" },
    { key: "title", label: "Title", group: "Content", type: "text" },
    { key: "excerpt", label: "Summary", group: "Content", type: "text", multiline: true },
    { key: "author", label: "Author", group: "Content", type: "text" },
    { key: "date", label: "Date", type: "text", group: "Content", description: "Like 2026-03-04." },
    {
      key: "minutes",
      label: "Minutes to Read",
      group: "Content",
      type: "slider",
      min: 0,
      max: 60,
      step: 1,
      unit: "min",
      description: "0 hides it.",
    },
    { key: "href", label: "Link", group: "Content", type: "text" },
    {
      key: "layout",
      label: "Layout",
      group: "Shape",
      type: "select",
      options: [
        { label: "Cover on top", value: "stacked" },
        { label: "Cover beside", value: "beside" },
      ],
    },
    { key: "width", label: "Width", group: "Shape", type: "slider", min: 260, max: 640, step: 10, unit: "px" },
    { key: "surfaceColor", label: "Surface", group: "Appearance", type: "color" },
    { key: "textColor", label: "Text", group: "Appearance", type: "color" },
    { key: "mutedColor", label: "Muted Text", group: "Appearance", type: "color" },
    { key: "accentColor", label: "Accent", group: "Appearance", type: "color" },
    { key: "borderColor", label: "Border", group: "Appearance", type: "color" },
    { key: "borderRadius", label: "Corner Radius", group: "Shape", type: "slider", min: 0, max: 28, step: 1, unit: "px" },
  ],
  contrastPairs: [
    { label: "Text", foreground: "textColor", background: "surfaceColor" },
    { label: "Muted text", foreground: "mutedColor", background: "surfaceColor" },
    { label: "Category", foreground: "accentColor", background: "surfaceColor" },
  ],
  brand: {
    surfaceColor: "surface",
    textColor: "text",
    mutedColor: "muted",
    accentColor: "primary",
    borderColor: "border",
    borderRadius: "radius",
  },
  presets: [
    { id: "stacked", name: "Stacked", values: { layout: "stacked" } },
    { id: "beside", name: "Beside", values: { layout: "beside" } },
    {
      group: "Theme",
      id: "light",
      name: "Light",
      values: { surfaceColor: "#FFFFFF", textColor: "#1C1917", mutedColor: "#57534E", accentColor: "#BE123C", borderColor: "#E7E5E4" },
    },
    {
      group: "Theme",
      id: "dark",
      name: "Dark",
      values: { surfaceColor: "#1C1917", textColor: "#F5F5F4", mutedColor: "#A8A29E", accentColor: "#FDA4AF", borderColor: "#44403C" },
    },
  ],

  version: "1.0.0",
  dependencies: [],
  styling: "tailwind",
  clientComponent: false,
  component: PostCard,
  defaults: postCardDefaults,
};
