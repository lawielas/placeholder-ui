import { z } from "zod";

import { hexColor, listOf, requiredText } from "../../shared/schema";
import { surfaceBrand, surfaceControls, surfacePairs, surfaceSchema, surfaceThemes } from "../../shared/surface";
import type { ComponentDefinition } from "../../types";

import { EventCalendar, eventCalendarDefaults, type EventCalendarConfig } from "./component";

export const eventCalendar: ComponentDefinition<EventCalendarConfig> = {
  id: "event-calendar",
  name: "Event Calendar",
  description: "A month of events: names in the grid when there's room, dots when there isn't, and the chosen day listed below.",
  category: "elements",
  tags: ["calendar", "events", "month", "schedule", "agenda", "planner", "dates"],
  schema: z
    .object({
      startDate: z.iso.date("Write the date as 2026-03-10."),
      events: listOf(
        z
          .object({
            title: requiredText(60, "Name this event."),
            date: z.iso.date("Write the date as 2026-03-10."),
            time: z.union([z.literal(""), z.string().regex(/^([01]\d|2[0-3]):[0-5]\d$/, "Write the time as 09:30, or leave it empty.")]),
            color: hexColor,
          })
          .strict(),
        0,
        40,
        "event",
      ),
      ...surfaceSchema,
      weekStart: z.enum(["monday", "sunday"]),
      emptyText: requiredText(60),
      borderRadius: z.number().int().min(0).max(28),
    })
    .strict(),
  controls: [
    {
      key: "startDate",
      label: "First Shown Day",
      type: "text",
      group: "Content",
      description: "Like 2026-03-10. In your app, pass today.",
    },
    {
      key: "events",
      label: "Events",
      type: "list",
      group: "Content",
      itemLabel: "Event",
      min: 0,
      max: 40,
      fields: [
        { key: "title", label: "Title", type: "text" },
        { key: "date", label: "Date", type: "text", placeholder: "2026-03-10" },
        { key: "time", label: "Time", type: "text", placeholder: "09:30", description: "Leave empty for all day." },
        { key: "color", label: "Color", type: "color" },
      ],
      newItem: { title: "New event", date: "2026-03-12", time: "15:00", color: "#2563EB" },
    },
    {
      key: "weekStart",
      label: "Week Starts On",
      group: "Content",
      type: "select",
      options: [
        { label: "Monday", value: "monday" },
        { label: "Sunday", value: "sunday" },
      ],
    },
    { key: "emptyText", label: "Empty Day", group: "Content", type: "text" },
    ...surfaceControls,
    { key: "borderRadius", label: "Corner Radius", group: "Shape", type: "slider", min: 0, max: 28, step: 1, unit: "px" },
  ],
  contrastPairs: [...surfacePairs],
  brand: { ...surfaceBrand, borderRadius: "radius" },
  presets: [
    { group: "Week", id: "monday", name: "From Monday", values: { weekStart: "monday" } },
    { group: "Week", id: "sunday", name: "From Sunday", values: { weekStart: "sunday" } },
    ...surfaceThemes("#6D28D9", "#C4B5FD"),
  ],

  version: "1.0.0",
  dependencies: [],
  styling: "tailwind",
  clientComponent: true,
  component: EventCalendar,
  defaults: eventCalendarDefaults,
};
