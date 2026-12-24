import { z } from "zod";

import { hexColor, listOf, requiredText } from "../../shared/schema";
import type { ComponentDefinition } from "../../types";

import { Combobox, comboboxDefaults, type ComboboxConfig } from "./component";

export const combobox: ComponentDefinition<ComboboxConfig> = {
  id: "combobox",
  name: "Combobox",
  description: "A select you can type in: filters as you go, works fully from the keyboard and submits with a form.",
  category: "forms",
  tags: ["combobox", "select", "autocomplete", "dropdown", "search", "typeahead", "picker", "form", "input"],
  version: "1.0.0",
  stage: "overlay",

  dependencies: [],
  styling: "tailwind",
  clientComponent: true,

  component: Combobox,
  defaults: comboboxDefaults,

  schema: z
    .object({
      label: requiredText(40, "Screen readers need a name for the field."),
      placeholder: z.string().max(60),
      options: listOf(
        z.object({ label: requiredText(48, "Name this option."), hint: z.string().max(48) }).strict(),
        1,
        50,
        "option",
      ),
      emptyText: requiredText(80, "Say what happens when nothing matches."),
      width: z.number().int().min(200).max(520),
      surfaceColor: hexColor,
      textColor: hexColor,
      mutedColor: hexColor,
      accentColor: hexColor,
      borderColor: hexColor,
      borderRadius: z.number().int().min(0).max(24),
    })
    .strict(),

  controls: [
    { key: "label", label: "Label", type: "text", group: "Content" },
    { key: "placeholder", label: "Placeholder", type: "text", group: "Content" },
    {
      key: "options",
      label: "Options",
      type: "list",
      group: "Content",
      itemLabel: "Option",
      min: 1,
      max: 50,
      fields: [
        { key: "label", label: "Name", type: "text" },
        { key: "hint", label: "Hint", type: "text", description: "A second line. Also searched." },
      ],
      newItem: { label: "New option", hint: "" },
    },
    { key: "emptyText", label: "No Matches Text", type: "text", group: "Content" },
    { key: "surfaceColor", label: "Surface", type: "color", group: "Appearance" },
    { key: "textColor", label: "Text", type: "color", group: "Appearance" },
    { key: "mutedColor", label: "Muted Text", type: "color", group: "Appearance" },
    { key: "accentColor", label: "Accent", type: "color", group: "Appearance" },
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
    { key: "width", label: "Width", type: "slider", group: "Shape", min: 200, max: 520, step: 4, unit: "px" },
  ],

  contrastPairs: [
    { label: "Text", foreground: "textColor", background: "surfaceColor" },
    { label: "Muted text", foreground: "mutedColor", background: "surfaceColor" },
    { label: "Check mark", foreground: "accentColor", background: "surfaceColor", kind: "graphic" },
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
    {
      group: "Example",
      id: "people",
      name: "People",
      values: {
        label: "Assign to",
        placeholder: "Search people",
        emptyText: "Nobody by that name.",
        options: [
          { label: "Amara Okafor", hint: "Design" },
          { label: "Diego Fuentes", hint: "Engineering" },
          { label: "Hana Suzuki", hint: "Research" },
          { label: "Lena Vogel", hint: "Marketing" },
          { label: "Noah Lindqvist", hint: "Engineering" },
          { label: "Priya Raman", hint: "Support" },
        ],
      },
    },
    {
      group: "Example",
      id: "time-zones",
      name: "Time zones",
      values: {
        label: "Time zone",
        placeholder: "Search a city",
        emptyText: "No city by that name.",
        options: [
          { label: "Los Angeles", hint: "UTC−8" },
          { label: "New York", hint: "UTC−5" },
          { label: "São Paulo", hint: "UTC−3" },
          { label: "London", hint: "UTC+0" },
          { label: "Lagos", hint: "UTC+1" },
          { label: "Nairobi", hint: "UTC+3" },
          { label: "Mumbai", hint: "UTC+5:30" },
          { label: "Tokyo", hint: "UTC+9" },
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
        accentColor: "#6D28D9",
        borderColor: "#D6D3D1",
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
        accentColor: "#A78BFA",
        borderColor: "#57534E",
      },
    },
  ],

  explainer: {
    summary: "What the field does for people, and what to keep when you change it.",
    steps: [
      {
        title: "Focus never leaves the field",
        body: "Arrow keys move the highlight, not the focus, so people can keep typing. aria-activedescendant tells screen readers which option is highlighted.",
        diagram: "arrow-keys",
        code: '<input role="combobox" aria-activedescendant="option-2" />',
      },
      {
        title: "Results are announced",
        body: "As the list narrows, a live region says how many options are left. People who can't see the list know whether to keep typing.",
        diagram: "live-region",
        code: '<p role="status">3 options</p>',
      },
    ],
  },
};
