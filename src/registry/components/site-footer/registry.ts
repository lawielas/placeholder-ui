import { z } from "zod";

import { blockBrand, logoControl } from "../../shared/blocks";
import {
  hexColor,
  href,
  listOf,
  requiredText,
  logoImage,
} from "../../shared/schema";
import type { ComponentDefinition } from "../../types";

import {
  SiteFooter,
  siteFooterDefaults,
  type SiteFooterConfig,
} from "./component";

/** A label and a safe link (no javascript:). */
const link = z
  .object({ label: requiredText(30, "Name this link."), href })
  .strict();

export const siteFooter: ComponentDefinition<SiteFooterConfig> = {
  id: "site-footer",
  name: "Site Footer",
  description:
    "Brand, columns of links and a legal row, each group a labelled navigation region.",
  category: "blocks",
  tags: [
    "footer",
    "site footer",
    "links",
    "navigation",
    "sitemap",
    "legal",
    "copyright",
    "block",
  ],
  version: "1.0.0",
  layout: "block",

  dependencies: [],
  styling: "tailwind",
  clientComponent: false,

  component: SiteFooter,
  defaults: siteFooterDefaults,

  schema: z
    .object({
      brandName: z
        .string()
        .trim()
        .min(1, "Give the footer a brand name.")
        .max(30),
      logo: logoImage,
      tagline: z.string().max(120),
      columns: listOf(
        z
          .object({
            heading: requiredText(
              30,
              "Give this column a heading; it names the navigation.",
            ),
            links: listOf(link, 1, 8, "link"),
          })
          .strict(),
        0,
        4,
        "column",
      ),
      bottomLinks: listOf(link, 0, 6, "link"),
      copyright: z.string().max(100),
      headingLevel: z.enum(["h2", "h3"]),
      backgroundColor: hexColor,
      textColor: hexColor,
      mutedColor: hexColor,
      accentColor: hexColor,
      borderColor: hexColor,
    })
    .strict(),

  controls: [
    { key: "brandName", label: "Brand Name", type: "text", group: "Brand" },
    logoControl("Brand"),
    { key: "tagline", label: "Tagline", type: "text", group: "Brand" },
    {
      key: "columns",
      label: "Link Columns",
      type: "list",
      group: "Links",
      itemLabel: "Column",
      min: 0,
      max: 4,
      fields: [
        { key: "heading", label: "Heading", type: "text" },
        { key: "links", label: "Links", type: "links", max: 8 },
      ],
      newItem: {
        heading: "Support",
        links: [{ label: "Help center", href: "/help" }],
      },
      description: "Links start with /, #, https:// or mailto:.",
    },
    {
      key: "bottomLinks",
      label: "Legal Links",
      type: "list",
      group: "Links",
      itemLabel: "Link",
      min: 0,
      max: 6,
      fields: [
        { key: "label", label: "Label", type: "text" },
        { key: "href", label: "Link", type: "text", placeholder: "/privacy" },
      ],
      newItem: { label: "Cookies", href: "/cookies" },
    },
    { key: "copyright", label: "Copyright", type: "text", group: "Links" },
    {
      key: "headingLevel",
      label: "Column Heading Level",
      type: "select",
      group: "Layout",
      description: "h2 in most pages; h3 if your footer sits under its own h2.",
      options: [
        { label: "h2", value: "h2" },
        { label: "h3", value: "h3" },
      ],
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
      label: "Links and Muted Text",
      type: "color",
      group: "Appearance",
    },
    {
      key: "accentColor",
      label: "Brand Mark",
      type: "color",
      group: "Appearance",
    },
    {
      key: "borderColor",
      label: "Divider",
      type: "color",
      group: "Appearance",
    },
  ],

  contrastPairs: [
    {
      label: "Headings",
      foreground: "textColor",
      background: "backgroundColor",
    },
    { label: "Links", foreground: "mutedColor", background: "backgroundColor" },
    {
      label: "Brand mark",
      foreground: "accentColor",
      background: "backgroundColor",
      kind: "graphic",
    },
  ],

  brand: { ...blockBrand },

  explainer: {
    summary:
      "A footer whose link groups are named landmarks, with safe links and an uploadable logo.",
    steps: [
      {
        title: "Named navigation regions",
        body: "Each column is a <nav> labelled by its heading, and the legal row is a nav named “Legal”, so screen-reader users can jump between them from the landmarks list.",
        diagram: "labelled-regions",
        code: "<nav aria-label={group.heading}>",
      },
      {
        title: "Links you can't break",
        body: "Every link is checked: paths, anchors, web and mail links pass; anything else becomes “#”, even in copied code.",
        diagram: "safe-links",
      },
      {
        title: "Lays out by its own width",
        body: "Container queries, not screen size, decide how many link columns sit side by side, so it fits a sidebar or a full-width page the same way.",
        diagram: "container-query",
      },
      {
        title: "Sample brand, decorative mark",
        body: 'Acme and its mark are samples. Upload your logo in the studio (PNG, JPEG, WebP or SVG, up to 64 KB) or pass any image URL as logo. It gets empty alt text because the brand name beside it is what people read; with no name, it\'s announced as "Logo".',
        diagram: "standalone-file",
      },
    ],
  },

  presets: [
    {
      id: "full",
      name: "Three columns",
      values: (({ columns, bottomLinks }) => ({ columns, bottomLinks }))(
        siteFooterDefaults,
      ),
    },
    {
      id: "simple",
      name: "Simple",
      values: {
        columns: [
          {
            heading: "Links",
            links: [
              { label: "Docs", href: "/docs" },
              { label: "Blog", href: "/blog" },
              { label: "Contact", href: "mailto:hello@example.com" },
            ],
          },
        ],
        bottomLinks: [
          { label: "Privacy", href: "/privacy" },
          { label: "Terms", href: "/terms" },
        ],
      },
    },
    {
      group: "Theme",
      id: "light",
      name: "Light",
      values: {
        backgroundColor: "#FAFAF9",
        textColor: "#1C1917",
        mutedColor: "#57534E",
        accentColor: "#6D28D9",
        borderColor: "#E7E5E4",
      },
    },
    {
      group: "Theme",
      id: "dark",
      name: "Dark",
      values: {
        backgroundColor: "#0C0A09",
        textColor: "#FAFAF9",
        mutedColor: "#A8A29E",
        accentColor: "#A78BFA",
        borderColor: "#292524",
      },
    },
  ],
};
