import { z } from "zod";

import { hexColor, listOf, requiredText } from "../../shared/schema";
import type { ComponentDefinition } from "../../types";

import { Carousel, carouselDefaults, type CarouselConfig } from "./component";

export const carousel: ComponentDefinition<CarouselConfig> = {
  id: "carousel",
  name: "Carousel",
  description:
    "Slides that scroll natively, so swiping, trackpads and the keyboard all work. Nothing moves on its own.",
  category: "elements",
  tags: ["carousel", "slider", "slideshow", "gallery", "slides", "swipe", "scroll snap", "images"],
  version: "1.0.0",

  dependencies: [],
  styling: "tailwind",
  clientComponent: true,

  component: Carousel,
  defaults: carouselDefaults,

  schema: z
    .object({
      label: requiredText(60, "Screen readers need a name for the carousel."),
      slides: listOf(
        z
          .object({ title: requiredText(48, "Give this slide a title."), text: z.string().max(120), color: hexColor })
          .strict(),
        2,
        12,
        "slide",
      ),
      perView: z.number().int().min(1).max(3),
      showArrows: z.boolean(),
      showDots: z.boolean(),
      gap: z.number().int().min(0).max(40),
      height: z.number().int().min(140).max(480),
      slideTextColor: hexColor,
      controlColor: hexColor,
      onControlColor: hexColor,
      borderRadius: z.number().int().min(0).max(40),
    })
    .strict(),

  controls: [
    {
      key: "label",
      label: "Name",
      type: "text",
      group: "Content",
      description: "Read out by screen readers; not shown.",
    },
    {
      key: "slides",
      label: "Slides",
      type: "list",
      group: "Content",
      itemLabel: "Slide",
      min: 2,
      max: 12,
      fields: [
        { key: "title", label: "Title", type: "text" },
        { key: "text", label: "Text", type: "text" },
        { key: "color", label: "Color", type: "color" },
      ],
      newItem: { title: "New slide", text: "", color: "#334155" },
    },
    { key: "perView", label: "Slides in View", type: "slider", group: "Behavior", min: 1, max: 3, step: 1 },
    { key: "showArrows", label: "Arrows", type: "boolean", group: "Behavior" },
    { key: "showDots", label: "Dots", type: "boolean", group: "Behavior" },
    { key: "slideTextColor", label: "Slide Text", type: "color", group: "Appearance" },
    { key: "controlColor", label: "Controls", type: "color", group: "Appearance" },
    { key: "onControlColor", label: "Control Icons", type: "color", group: "Appearance" },
    {
      key: "borderRadius",
      label: "Border Radius",
      type: "slider",
      group: "Shape",
      min: 0,
      max: 40,
      step: 1,
      unit: "px",
    },
    { key: "gap", label: "Gap", type: "slider", group: "Shape", min: 0, max: 40, step: 2, unit: "px" },
    { key: "height", label: "Height", type: "slider", group: "Shape", min: 140, max: 480, step: 10, unit: "px" },
  ],

  contrastPairs: [{ label: "Arrow icons", foreground: "onControlColor", background: "controlColor", kind: "graphic" }],

  brand: { controlColor: "primary", onControlColor: "onPrimary", borderRadius: "radius" },

  presets: [
    {
      group: "Example",
      id: "trips",
      name: "Trips",
      values: {
        label: "Weekend trips",
        perView: 1,
        height: 220,
        slides: [
          { title: "Lisbon", text: "Tiled streets and a tram to the river", color: "#9A3412" },
          { title: "Tromsø", text: "Northern lights from a cabin window", color: "#155E75" },
          { title: "Oaxaca", text: "Markets, mezcal and mountain roads", color: "#9D174D" },
          { title: "Kyoto", text: "Early temples before the crowds", color: "#3F6212" },
          { title: "Essaouira", text: "Wind, blue boats and grilled fish", color: "#1E40AF" },
        ],
      },
    },
    {
      group: "Example",
      id: "tips",
      name: "Tips",
      values: {
        label: "Tips to get started",
        perView: 2,
        height: 180,
        slides: [
          { title: "Invite your team", text: "Projects are easier with company", color: "#3730A3" },
          { title: "Connect a calendar", text: "See deadlines next to meetings", color: "#0F766E" },
          { title: "Set a weekly goal", text: "Small and steady works best", color: "#7C2D12" },
          { title: "Try the shortcuts", text: "Press ? to see them all", color: "#334155" },
        ],
      },
    },
    { group: "Theme", id: "light", name: "Light", values: { controlColor: "#1C1917", onControlColor: "#FFFFFF" } },
    { group: "Theme", id: "dark", name: "Dark", values: { controlColor: "#F5F5F4", onControlColor: "#1C1917" } },
  ],
};
