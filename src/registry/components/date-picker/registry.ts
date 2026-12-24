import { z } from "zod";

import { hexColor, requiredText } from "../../shared/schema";
import type { ComponentDefinition } from "../../types";

import { DatePicker, datePickerDefaults, type DatePickerConfig } from "./component";

export const datePicker: ComponentDefinition<DatePickerConfig> = {
  id: "date-picker",
  name: "Date Picker",
  description:
    "A date field with a calendar, or the calendar alone. Knows other languages, week starts and days you can't choose.",
  category: "forms",
  tags: ["date", "date picker", "calendar", "day", "month", "booking", "schedule", "form", "input"],
  version: "1.0.0",
  stage: "overlay",

  dependencies: [],
  styling: "tailwind",
  clientComponent: true,

  component: DatePicker,
  defaults: datePickerDefaults,

  schema: z
    .object({
      label: requiredText(40, "Screen readers need a name for the field."),
      placeholder: requiredText(40, "Say what to do, like Choose a date."),
      display: z.enum(["field", "calendar"]),
      locale: z.enum(["en-US", "en-GB", "de-DE", "fr-FR", "es-ES", "pt-BR", "ja-JP"]),
      weekStart: z.enum(["monday", "sunday"]),
      disablePast: z.boolean(),
      disableWeekends: z.boolean(),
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
    { key: "label", label: "Label", type: "text", group: "Content" },
    {
      key: "placeholder",
      label: "Placeholder",
      type: "text",
      group: "Content",
      visibleWhen: { key: "display", equals: "field" },
    },
    {
      key: "display",
      label: "Show",
      type: "select",
      group: "Behavior",
      options: [
        { label: "Field with calendar", value: "field" },
        { label: "Calendar only", value: "calendar" },
      ],
    },
    {
      key: "locale",
      label: "Language",
      type: "select",
      group: "Behavior",
      options: [
        { label: "English (US)", value: "en-US" },
        { label: "English (UK)", value: "en-GB" },
        { label: "German", value: "de-DE" },
        { label: "French", value: "fr-FR" },
        { label: "Spanish", value: "es-ES" },
        { label: "Portuguese (Brazil)", value: "pt-BR" },
        { label: "Japanese", value: "ja-JP" },
      ],
      description: "Names of days and months, and the date format.",
    },
    {
      key: "weekStart",
      label: "Week Starts On",
      type: "select",
      group: "Behavior",
      options: [
        { label: "Monday", value: "monday" },
        { label: "Sunday", value: "sunday" },
      ],
    },
    { key: "disablePast", label: "Block Past Days", type: "boolean", group: "Behavior" },
    { key: "disableWeekends", label: "Block Weekends", type: "boolean", group: "Behavior" },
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
  ],

  contrastPairs: [
    { label: "Text", foreground: "textColor", background: "surfaceColor" },
    { label: "Muted text", foreground: "mutedColor", background: "surfaceColor" },
    { label: "Chosen day", foreground: "onAccentColor", background: "accentColor" },
    { label: "Today", foreground: "accentColor", background: "surfaceColor", kind: "graphic" },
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
      id: "field",
      name: "Field",
      values: { display: "field", label: "Start date", disablePast: false, disableWeekends: false },
    },
    {
      group: "Example",
      id: "booking",
      name: "Booking",
      values: { display: "calendar", label: "Choose a weekday", disablePast: true, disableWeekends: true },
    },
    {
      group: "Theme",
      id: "light",
      name: "Light",
      values: {
        surfaceColor: "#FFFFFF",
        textColor: "#1C1917",
        mutedColor: "#78716C",
        accentColor: "#0F766E",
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
        accentColor: "#5EEAD4",
        borderColor: "#57534E",
        onAccentColor: "#042F2E",
      },
    },
  ],

  explainer: {
    summary: "A calendar is a grid of 42 buttons. These choices keep it usable.",
    steps: [
      {
        title: "One Tab stop",
        body: "Tab reaches the calendar once, then arrow keys move by day and week, and Page Up and Page Down by month. Otherwise leaving the calendar would take 42 presses.",
        diagram: "arrow-keys",
        code: "<button tabIndex={day === cursor ? 0 : -1}>",
      },
      {
        title: "Days are read in full",
        body: 'A bare "3" says nothing on its own. Each day\'s name includes the weekday, month and year, in the language you chose.',
        diagram: "labelled-regions",
        code: 'aria-label="Tuesday, March 3, 2026"',
      },
    ],
  },
};
