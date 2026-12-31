import { z } from "zod";

import {
  blockBrand,
  blockColorControls,
  blockColorSchema,
  headingLevel,
  radiusControl,
  themePresets,
  titleLevelControl,
} from "../../shared/blocks";
import { hexColor, href, requiredText } from "../../shared/schema";
import type { ComponentDefinition } from "../../types";

import { CtaBanner, ctaBannerDefaults, type CtaBannerConfig } from "./component";

export const ctaBanner: ComponentDefinition<CtaBannerConfig> = {
  id: "cta-banner",
  name: "Call to Action",
  description: "A closing banner with one clear next step: solid, with rings, or outlined.",
  category: "blocks",
  tags: ["cta", "call to action", "banner", "conversion", "section", "block", "landing page"],
  layout: "block",
  schema: z
    .object({
      headingLevel,
      ...blockColorSchema,
      borderRadius: z.number().int().min(0).max(28),
      title: requiredText(80),
      text: z.string().max(200),
      primaryLabel: requiredText(30),
      primaryHref: href,
      secondaryLabel: z.string().max(30),
      secondaryHref: href,
      look: z.enum(["solid", "gradient", "outline"]),
      align: z.enum(["center", "split"]),
      accentTextColor: hexColor,
    })
    .strict(),
  controls: [
    { key: "title", label: "Title", group: "Content", type: "text" },
    { key: "text", label: "Text", group: "Content", type: "text", multiline: true },
    { key: "primaryLabel", label: "Main Button", group: "Actions", type: "text" },
    { key: "primaryHref", label: "Main Link", group: "Actions", type: "text" },
    { key: "secondaryLabel", label: "Second Button", group: "Actions", type: "text", description: "Leave empty to hide it." },
    { key: "secondaryHref", label: "Second Link", group: "Actions", type: "text" },
    {
      key: "look",
      label: "Look",
      group: "Layout",
      type: "select",
      options: [
        { label: "Solid", value: "solid" },
        { label: "Solid with rings", value: "gradient" },
        { label: "Outline", value: "outline" },
      ],
    },
    {
      key: "align",
      label: "Layout",
      group: "Layout",
      type: "select",
      options: [
        { label: "Centered", value: "center" },
        { label: "Buttons beside", value: "split" },
      ],
    },
    titleLevelControl,
    ...blockColorControls,
    { key: "accentTextColor", label: "On Accent", group: "Appearance", type: "color" },
    radiusControl,
  ],
  contrastPairs: [
    { label: "Text on accent", foreground: "accentTextColor", background: "accentColor" },
    { label: "Text", foreground: "textColor", background: "backgroundColor", when: { key: "look", equals: "outline" } },
    { label: "Muted text", foreground: "mutedColor", background: "backgroundColor", when: { key: "look", equals: "outline" } },
  ],
  brand: { ...blockBrand, accentTextColor: "onPrimary", borderRadius: "radius" },
  presets: [
    { id: "solid", name: "Solid", values: { look: "solid", align: "center" } },
    { id: "rings", name: "Rings", values: { look: "gradient", align: "split" } },
    { id: "outline", name: "Outline", values: { look: "outline", align: "split" } },
    ...themePresets({ accentColor: "#4338CA", accentTextColor: "#FFFFFF" }, { accentColor: "#C7D2FE", accentTextColor: "#1E1B4B" }),
  ],

  version: "1.0.0",
  dependencies: [],
  styling: "tailwind",
  clientComponent: false,
  component: CtaBanner,
  defaults: ctaBannerDefaults,
};
