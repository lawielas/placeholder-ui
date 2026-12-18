import { z } from "zod";

import type { ComponentDefinition } from "../../types";

import { Countdown, countdownDefaults, type CountdownConfig } from "./component";

const hexColor = z.string().regex(/^#[0-9a-fA-F]{6}$/);

export const countdown: ComponentDefinition<CountdownConfig> = {
  id: "countdown",
  name: "Countdown",
  description: "Days, hours, minutes and seconds to a date, with digits that slide as they change.",
  category: "text",
  tags: ["countdown", "timer", "launch", "date", "clock", "event", "animated"],
  version: "1.0.0",

  dependencies: [],
  styling: "tailwind",
  clientComponent: true,

  component: Countdown,
  defaults: countdownDefaults,

  schema: z
    .object({
      label: z.string().max(40),
      target: z
        .string()
        .max(40)
        .refine(
          (value) => value === "" || (/^\d{4}-\d{2}-\d{2}(T\d{2}:\d{2}(:\d{2})?(\.\d+)?(Z|[+-]\d{2}:\d{2})?)?$/.test(value) && Number.isFinite(Date.parse(value))),
          "Use a date like 2027-03-01T09:00, or leave empty for a demo.",
        ),
      endText: z.string().trim().min(1, "Write what to show when it ends.").max(40),
      showSeconds: z.boolean(),
      variant: z.enum(["cards", "inline"]),
      textColor: hexColor,
      cardColor: hexColor,
      cardTextColor: hexColor,
      fontSize: z.number().int().min(20).max(72),
    })
    .strict(),

  controls: [
    { key: "label", label: "Label", type: "text", group: "Content" },
    {
      key: "target",
      label: "Count Down To",
      type: "text",
      group: "Content",
      description: "A date and time like 2027-03-01T09:00 (your visitor's time zone), or add Z for UTC. Empty counts to a week from now as a demo.",
    },
    { key: "endText", label: "When It Ends", type: "text", group: "Content" },
    { key: "showSeconds", label: "Seconds", type: "boolean", group: "Content" },
    {
      key: "variant",
      label: "Style",
      type: "select",
      group: "Appearance",
      options: [
        { label: "Cards", value: "cards" },
        { label: "Inline", value: "inline" },
      ],
    },
    { key: "textColor", label: "Text Color", type: "color", group: "Appearance" },
    { key: "cardColor", label: "Card Color", type: "color", group: "Appearance", visibleWhen: { key: "variant", equals: "cards" } },
    { key: "cardTextColor", label: "Card Text", type: "color", group: "Appearance", visibleWhen: { key: "variant", equals: "cards" } },
    { key: "fontSize", label: "Digit Size", type: "slider", group: "Typography", min: 20, max: 72, step: 1, unit: "px" },
  ],

  contrastPairs: [{ label: "Digits on cards", foreground: "cardTextColor", background: "cardColor", kind: "large-text", when: { key: "variant", equals: "cards" } }],

  brand: { textColor: "text" },

  presets: [
    { id: "ink", name: "Ink cards", values: { variant: "cards", cardColor: "#1C1917", cardTextColor: "#FAFAF9" } },
    { id: "violet", name: "Violet", values: { variant: "cards", cardColor: "#5B21B6", cardTextColor: "#FFFFFF", textColor: "#4C1D95" } },
    { id: "inline", name: "Inline", values: { variant: "inline", fontSize: 48 } },
    { id: "minimal", name: "No seconds", values: { showSeconds: false, label: "Sale ends in" } },
  ],
};
