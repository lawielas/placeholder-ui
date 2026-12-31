import { z } from "zod";

import { listOf, requiredText } from "../../shared/schema";
import { surfaceBrand, surfaceControls, surfacePairs, surfaceSchema, surfaceThemes } from "../../shared/surface";
import type { ComponentDefinition } from "../../types";

import { DateRangePicker, dateRangePickerDefaults, type DateRangePickerConfig } from "./component";

export const dateRangePicker: ComponentDefinition<DateRangePickerConfig> = {
  id: "date-range-picker",
  name: "Date Range Picker",
  description: "A first and a last day from one calendar, in either order, with quick ranges and full keyboard support.",
  category: "forms",
  tags: ["date", "range", "calendar", "period", "booking", "report", "picker", "form", "input"],
  stage: "overlay",
  schema: z
    .object({
      quickRanges: listOf(
        z.object({ label: requiredText(20, "Name this range."), days: z.number().int().min(1).max(366) }).strict(),
        0,
        6,
        "quick range",
      ),
      ...surfaceSchema,
      label: requiredText(40),
      placeholder: requiredText(40),
      weekStart: z.enum(["monday", "sunday"]),
      disablePast: z.boolean(),
      borderRadius: z.number().int().min(0).max(24),
    })
    .strict(),
  controls: [
    { key: "label", label: "Label", group: "Content", type: "text" },
    { key: "placeholder", label: "Placeholder", group: "Content", type: "text" },
    {
      key: "quickRanges",
      label: "Quick Ranges",
      type: "list",
      group: "Dates",
      itemLabel: "Range",
      min: 0,
      max: 6,
      fields: [
        { key: "label", label: "Label", type: "text" },
        { key: "days", label: "Days, ending today", type: "number", min: 1, max: 366, step: 1 },
      ],
      newItem: { label: "Last year", days: 365 },
    },
    {
      key: "weekStart",
      label: "Week Starts On",
      group: "Dates",
      type: "select",
      options: [
        { label: "Monday", value: "monday" },
        { label: "Sunday", value: "sunday" },
      ],
    },
    { key: "disablePast", label: "No Past Days", group: "Dates", type: "boolean", description: "For bookings." },
    ...surfaceControls,
    { key: "borderRadius", label: "Corner Radius", group: "Shape", type: "slider", min: 0, max: 24, step: 1, unit: "px" },
  ],
  contrastPairs: [...surfacePairs],
  brand: { ...surfaceBrand, borderRadius: "radius" },
  presets: [
    {
      group: "Example",
      id: "report",
      name: "Report",
      values: { label: "Report period", placeholder: "Choose dates", quickRanges: dateRangePickerDefaults.quickRanges, disablePast: false },
    },
    {
      group: "Example",
      id: "booking",
      name: "Booking",
      values: { label: "Your stay", placeholder: "Arrival to departure", quickRanges: [], disablePast: true },
    },
    ...surfaceThemes("#0F766E", "#5EEAD4"),
  ],

  version: "1.0.0",
  dependencies: [],
  styling: "tailwind",
  clientComponent: true,
  component: DateRangePicker,
  defaults: dateRangePickerDefaults,
};
