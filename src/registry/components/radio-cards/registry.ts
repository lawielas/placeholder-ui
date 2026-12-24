import { z } from "zod";

import { hexColor, listOf, requiredText } from "../../shared/schema";
import type { ComponentDefinition } from "../../types";

import { RadioCards, radioCardsDefaults, type RadioCardsConfig } from "./component";

export const radioCards: ComponentDefinition<RadioCardsConfig> = {
  id: "radio-cards",
  name: "Radio Cards",
  description:
    "One choice from a few, with room to explain each. Real radio buttons, so forms and arrow keys just work.",
  category: "forms",
  tags: ["radio", "cards", "radio group", "options", "plan", "delivery", "choice", "select", "form"],
  version: "1.0.0",

  dependencies: [],
  styling: "tailwind",
  clientComponent: true,

  component: RadioCards,
  defaults: radioCardsDefaults,

  schema: z
    .object({
      legend: requiredText(80, "Say what people are choosing."),
      options: listOf(
        z
          .object({
            title: requiredText(40, "Name this option."),
            description: z.string().max(120),
            badge: z.string().max(16),
          })
          .strict(),
        2,
        9,
        "option",
      ),
      columns: z.enum(["one", "two", "three"]),
      gap: z.number().int().min(4).max(28),
      surfaceColor: hexColor,
      textColor: hexColor,
      mutedColor: hexColor,
      accentColor: hexColor,
      onAccentColor: hexColor,
      borderColor: hexColor,
      borderRadius: z.number().int().min(0).max(24),
    })
    .strict(),

  controls: [
    { key: "legend", label: "Question", type: "text", group: "Content" },
    {
      key: "options",
      label: "Options",
      type: "list",
      group: "Content",
      itemLabel: "Option",
      min: 2,
      max: 9,
      fields: [
        { key: "title", label: "Title", type: "text" },
        { key: "description", label: "Description", type: "text" },
        { key: "badge", label: "Price or note", type: "text" },
      ],
      newItem: { title: "Another option", description: "", badge: "" },
    },
    {
      key: "columns",
      label: "Columns",
      type: "select",
      group: "Shape",
      options: [
        { label: "One", value: "one" },
        { label: "Two", value: "two" },
        { label: "Three", value: "three" },
      ],
      description: "When there's room for them.",
    },
    { key: "surfaceColor", label: "Surface", type: "color", group: "Appearance" },
    { key: "textColor", label: "Text", type: "color", group: "Appearance" },
    { key: "mutedColor", label: "Muted Text", type: "color", group: "Appearance" },
    { key: "accentColor", label: "Accent", type: "color", group: "Appearance" },
    { key: "onAccentColor", label: "On Accent", type: "color", group: "Appearance" },
    { key: "borderColor", label: "Border", type: "color", group: "Appearance" },
    {
      key: "borderRadius",
      label: "Border Radius",
      type: "slider",
      group: "Shape",
      min: 0,
      max: 24,
      step: 1,
      unit: "px",
    },
    { key: "gap", label: "Gap", type: "slider", group: "Shape", min: 4, max: 28, step: 1, unit: "px" },
  ],

  contrastPairs: [
    { label: "Text", foreground: "textColor", background: "surfaceColor" },
    { label: "Chosen mark", foreground: "accentColor", background: "surfaceColor", kind: "graphic" },
    { label: "Dot", foreground: "onAccentColor", background: "accentColor", kind: "graphic" },
  ],

  brand: {
    surfaceColor: "surface",
    textColor: "text",
    mutedColor: "muted",
    accentColor: "primary",
    onAccentColor: "onPrimary",
    borderColor: "border",
    borderRadius: "radius",
  },

  presets: [
    {
      group: "Example",
      id: "delivery",
      name: "Delivery",
      values: {
        legend: "How should we deliver it?",
        columns: "one",
        options: [
          { title: "Standard", description: "Four to six working days", badge: "Free" },
          { title: "Express", description: "Tomorrow, if you order by 3 pm", badge: "$12" },
          { title: "Pick up", description: "Ready in two hours at your nearest store", badge: "Free" },
        ],
      },
    },
    {
      group: "Example",
      id: "plan",
      name: "Plan",
      values: {
        legend: "Choose a plan",
        columns: "three",
        options: [
          { title: "Solo", description: "One person, three projects", badge: "$0" },
          { title: "Team", description: "Up to ten people, unlimited projects", badge: "$24" },
          { title: "Company", description: "Single sign-on and audit log", badge: "$80" },
        ],
      },
    },
    {
      group: "Theme",
      id: "light",
      name: "Light",
      values: {
        surfaceColor: "#FFFFFF",
        textColor: "#1C1917",
        mutedColor: "#78716C",
        accentColor: "#BE123C",
        borderColor: "#D6D3D1",
        onAccentColor: "#FFFFFF",
      },
    },
    {
      group: "Theme",
      id: "dark",
      name: "Dark",
      values: {
        surfaceColor: "#1C1917",
        textColor: "#F5F5F4",
        mutedColor: "#A8A29E",
        accentColor: "#FDA4AF",
        borderColor: "#57534E",
        onAccentColor: "#1C1917",
      },
    },
  ],
};
