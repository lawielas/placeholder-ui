import { z } from "zod";

import { blockBrand, blockColorControls, blockColorSchema, blockContrastPairs, headingLevel, headingLevelControl, radiusControl, themePresets } from "../../shared/blocks";
import { ICONS } from "../../shared/icons";
import { iconPath, listOf, requiredText } from "../../shared/schema";
import type { ComponentDefinition } from "../../types";

import { FeatureGrid, featureGridDefaults, type FeatureGridConfig } from "./component";

export const featureGrid: ComponentDefinition<FeatureGridConfig> = {
  id: "feature-grid",
  name: "Feature Grid",
  description: "A grid of features, each with any icon, a title and a short description.",
  category: "blocks",
  tags: ["features", "benefits", "grid", "icons", "landing page", "marketing", "section", "block"],
  version: "1.0.0",
  layout: "block",
  dependencies: [],
  styling: "tailwind",
  clientComponent: false,
  component: FeatureGrid,
  defaults: featureGridDefaults,

  schema: z
    .object({
      eyebrow: z.string().max(40),
      title: requiredText(80, "Give the section a title; it's the heading."),
      subtitle: z.string().max(200),
      features: listOf(
        z.object({ icon: iconPath, title: requiredText(40, "Give this feature a title."), description: z.string().max(160) }).strict(),
        1,
        9,
        "feature",
      ),
      columns: z.enum(["2", "3"]),
      variant: z.enum(["cards", "plain"]),
      headingLevel,
      ...blockColorSchema,
      borderRadius: z.number().int().min(0).max(28),
    })
    .strict(),

  controls: [
    { key: "eyebrow", label: "Eyebrow", type: "text", group: "Content" },
    { key: "title", label: "Title", type: "text", group: "Content" },
    { key: "subtitle", label: "Subtitle", type: "text", multiline: true, group: "Content" },
    {
      key: "features",
      label: "Features",
      type: "list",
      group: "Features",
      itemLabel: "Feature",
      min: 1,
      max: 9,
      fields: [
        { key: "icon", label: "Icon", type: "icon" },
        { key: "title", label: "Title", type: "text" },
        { key: "description", label: "Description", type: "textarea" },
      ],
      newItem: { icon: ICONS.rocket, title: "New feature", description: "What it does for people, in a sentence." },
    },
    {
      key: "columns",
      label: "Columns",
      type: "select",
      group: "Layout",
      description: "On wide screens; narrower ones use fewer.",
      options: [
        { label: "3", value: "3" },
        { label: "2", value: "2" },
      ],
    },
    {
      key: "variant",
      label: "Style",
      type: "select",
      group: "Layout",
      options: [
        { label: "Cards", value: "cards" },
        { label: "Plain", value: "plain" },
      ],
    },
    headingLevelControl("Feature titles"),
    ...blockColorControls,
    radiusControl,
  ],

  contrastPairs: [...blockContrastPairs],

  brand: { ...blockBrand, borderRadius: "radius" },

  explainer: {
    summary: "Features with any icon, in a grid that adapts to the space it's given.",
    steps: [
      {
        title: "Any icon, only the ones you use",
        body: "Pick from about 2,200 Lucide icons. Each is stored as one SVG path, so the copied file carries just your picks, and the icons are decorative (the title says it all).",
        diagram: "standalone-file",
      },
      {
        title: "Lays out by its own width",
        body: "Container queries, not screen size, decide one, two or three columns, so it fits a sidebar or a full-width page the same way.",
        diagram: "container-query",
      },
      {
        title: "Heading order that makes sense",
        body: "Pick h1 or h2 for the section title and every feature title goes one level down, so the page outline stays correct.",
        diagram: "labelled-regions",
      },
    ],
  },

  presets: [
    { id: "cards", name: "Cards", values: { variant: "cards", columns: "3" } },
    { id: "plain", name: "Plain", values: { variant: "plain", columns: "3" } },
    {
      id: "four",
      name: "Four, in two columns",
      values: {
        columns: "2",
        features: [{ icon: ICONS.lock, title: "Private by design", description: "Your data stays yours, encrypted at rest and in transit." }, { icon: ICONS.clock, title: "Saves hours", description: "Automate the busywork and get the afternoon back." }, { icon: ICONS.heart, title: "Loved by users", description: "Rated 4.9 by thousands of happy teams." }, { icon: ICONS.sparkles, title: "Delightful", description: "Small touches that make the everyday feel good." }],
      },
    },
    ...themePresets(),
  ],
};
