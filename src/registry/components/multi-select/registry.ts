import { z } from "zod";

import { listOf, requiredText } from "../../shared/schema";
import { surfaceBrand, surfaceControls, surfacePairs, surfaceSchema, surfaceThemes } from "../../shared/surface";
import type { ComponentDefinition } from "../../types";

import { MultiSelect, multiSelectDefaults, type MultiSelectConfig } from "./component";

export const multiSelect: ComponentDefinition<MultiSelectConfig> = {
  id: "multi-select",
  name: "Multi-select",
  description: "Choose several from a list you can search. Choices become tags, and the list stays open while you pick.",
  category: "forms",
  tags: ["multiselect", "select", "tags", "combobox", "search", "filter", "dropdown", "form", "input"],
  stage: "overlay",
  schema: z
    .object({
      options: listOf(requiredText(40, "Name this option."), 2, 40, "option"),
      chosen: z.array(requiredText(40)).max(10, "Up to 10 choices."),
      ...surfaceSchema,
      label: requiredText(40),
      placeholder: z.string().max(40),
      limit: z.number().int().min(0).max(20),
      emptyText: requiredText(60),
      width: z.number().int().min(240).max(640),
      borderRadius: z.number().int().min(0).max(24),
    })
    .strict(),
  controls: [
    { key: "label", label: "Label", group: "Content", type: "text" },
    { key: "placeholder", label: "Placeholder", group: "Content", type: "text" },
    { key: "options", label: "Options", type: "list", group: "Content", itemLabel: "Option", min: 2, max: 40, newItem: "Another topic" },
    { key: "chosen", label: "Chosen at First", type: "list", group: "Content", itemLabel: "Choice", min: 0, max: 10, newItem: "Forms" },
    { key: "limit", label: "Most Choices", group: "Content", type: "number", min: 0, max: 20, step: 1, description: "0 for no limit." },
    { key: "emptyText", label: "No Results", group: "Content", type: "text" },
    ...surfaceControls,
    { key: "width", label: "Width", group: "Shape", type: "slider", min: 240, max: 640, step: 10, unit: "px" },
    { key: "borderRadius", label: "Corner Radius", group: "Shape", type: "slider", min: 0, max: 24, step: 1, unit: "px" },
  ],
  contrastPairs: [...surfacePairs],
  brand: { ...surfaceBrand, borderRadius: "radius" },
  explainer: {
    summary: "A searchable list that keeps your place while you choose several things.",
    steps: [
      {
        title: "Focus stays in the field",
        body: "Arrow keys move through the list and Enter adds or removes, while typing keeps filtering. Backspace in the empty field takes back the last choice.",
        diagram: "arrow-keys",
      },
      {
        title: "Every change is said out loud",
        body: "“Color added, 3 chosen.” A polite live region tells people who can't see the tags appear.",
        diagram: "live-region",
      },
    ],
  },
  presets: [
    {
      id: "topics",
      name: "Topics",
      values: {
        label: "Topics",
        placeholder: "Add a topic",
        options: multiSelectDefaults.options,
        chosen: ["Color", "Typography"],
        limit: 5,
      },
    },
    {
      id: "languages",
      name: "Languages",
      values: {
        label: "Languages you speak",
        placeholder: "Add a language",
        options: ["Arabic", "English", "French", "German", "Hindi", "Japanese", "Norwegian", "Portuguese", "Spanish", "Swahili"],
        chosen: ["English"],
        limit: 0,
      },
    },
    ...surfaceThemes("#BE123C", "#FDA4AF"),
  ],

  version: "1.0.0",
  dependencies: [],
  styling: "tailwind",
  clientComponent: true,
  component: MultiSelect,
  defaults: multiSelectDefaults,
};
