import { z } from "zod";

import {
  blockBrand,
  blockColorControls,
  blockColorSchema,
  blockContrastPairs,
  headingLevel,
  headingLevelControl,
  radiusControl,
  themePresets,
} from "../../shared/blocks";
import { href, listOf, requiredText } from "../../shared/schema";
import type { ComponentDefinition } from "../../types";

import { BlogList, blogListDefaults, type BlogListConfig } from "./component";

export const blogList: ComponentDefinition<BlogListConfig> = {
  id: "blog-list",
  name: "Blog List",
  description: "Recent posts with covers, dates and a featured first post. Each post is one short link you can click anywhere.",
  category: "blocks",
  tags: ["blog", "articles", "posts", "news", "content", "section", "block", "landing page"],
  layout: "block",
  schema: z
    .object({
      posts: listOf(
        z
          .object({
            title: requiredText(100, "Give this post a title."),
            excerpt: z.string().max(240),
            category: z.string().max(30),
            author: z.string().max(50),
            date: z.iso.date("Write the date as 2026-03-18."),
            href,
          })
          .strict(),
        1,
        9,
        "post",
      ),
      headingLevel,
      ...blockColorSchema,
      borderRadius: z.number().int().min(0).max(28),
      title: requiredText(80),
      subtitle: z.string().max(200),
      featuredFirst: z.boolean(),
      showCovers: z.boolean(),
      allLabel: z.string().max(30),
      allHref: href,
    })
    .strict(),
  controls: [
    { key: "title", label: "Title", group: "Content", type: "text" },
    { key: "subtitle", label: "Subtitle", group: "Content", type: "text", multiline: true },
    {
      key: "posts",
      label: "Posts",
      type: "list",
      group: "Content",
      itemLabel: "Post",
      min: 1,
      max: 9,
      fields: [
        { key: "title", label: "Title", type: "text" },
        { key: "excerpt", label: "Summary", type: "textarea" },
        { key: "category", label: "Category", type: "text" },
        { key: "author", label: "Author", type: "text" },
        { key: "date", label: "Date", type: "text", placeholder: "2026-03-18" },
        { key: "href", label: "Link", type: "text" },
      ],
      newItem: {
        title: "A new post",
        excerpt: "One or two lines that say why it's worth reading.",
        category: "News",
        author: "Alex Kim",
        date: "2026-01-15",
        href: "#",
      },
    },
    { key: "featuredFirst", label: "Feature the First Post", group: "Layout", type: "boolean" },
    {
      key: "showCovers",
      label: "Covers",
      group: "Layout",
      type: "boolean",
      description: "Drawn from your accent color. In your app, give a post an image.",
    },
    { key: "allLabel", label: "All Posts Link", group: "Content", type: "text", description: "Leave empty to hide it." },
    { key: "allHref", label: "All Posts URL", group: "Content", type: "text" },
    headingLevelControl("Post titles"),
    ...blockColorControls,
    radiusControl,
  ],
  contrastPairs: [...blockContrastPairs],
  brand: { ...blockBrand, borderRadius: "radius" },
  presets: [
    { id: "featured", name: "Featured", values: { featuredFirst: true, showCovers: true } },
    { id: "even", name: "Even", values: { featuredFirst: false, showCovers: true } },
    { id: "text", name: "Text only", values: { featuredFirst: false, showCovers: false } },
    ...themePresets({ accentColor: "#1D4ED8" }, { accentColor: "#93C5FD" }),
  ],

  version: "1.0.0",
  dependencies: [],
  styling: "tailwind",
  clientComponent: false,
  component: BlogList,
  defaults: blogListDefaults,
};
