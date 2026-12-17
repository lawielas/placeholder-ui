import { z } from "zod";

import type { ComponentDefinition } from "../../types";

import { StatusIndicator, statusIndicatorDefaults, type StatusIndicatorConfig } from "./component";

const hexColor = z.string().regex(/^#[0-9a-fA-F]{6}$/);

export const statusIndicator: ComponentDefinition<StatusIndicatorConfig> = {
  id: "status-indicator",
  name: "Status Indicator",
  description: "A pulsing dot with a label, like “All systems operational”.",
  category: "elements",
  tags: ["status", "indicator", "dot", "live", "online", "uptime", "pulse", "element"],
  version: "1.0.0",

  dependencies: [],
  styling: "tailwind",
  clientComponent: false,

  component: StatusIndicator,
  defaults: statusIndicatorDefaults,

  schema: z
    .object({
      label: z.string().trim().min(1, "The status needs a label; the dot alone isn't enough.").max(60),
      dotColor: hexColor,
      pulse: z.boolean(),
      variant: z.enum(["pill", "plain"]),
      size: z.enum(["sm", "md", "lg"]),
      textColor: hexColor,
      backgroundColor: hexColor,
      borderColor: hexColor,
    })
    .strict(),

  controls: [
    { key: "label", label: "Label", type: "text", group: "Content", description: "Says what the status is; the dot's color only adds to it." },
    { key: "pulse", label: "Pulse", type: "boolean", group: "Content" },
    {
      key: "variant",
      label: "Style",
      type: "select",
      group: "Appearance",
      options: [
        { label: "Pill", value: "pill" },
        { label: "Plain", value: "plain" },
      ],
    },
    { key: "dotColor", label: "Dot Color", type: "color", group: "Appearance" },
    { key: "textColor", label: "Text Color", type: "color", group: "Appearance" },
    { key: "backgroundColor", label: "Pill Background", type: "color", group: "Appearance", visibleWhen: { key: "variant", equals: "pill" } },
    { key: "borderColor", label: "Pill Border", type: "color", group: "Appearance", visibleWhen: { key: "variant", equals: "pill" } },
    {
      key: "size",
      label: "Size",
      type: "select",
      group: "Layout & Spacing",
      options: [
        { label: "Small", value: "sm" },
        { label: "Medium", value: "md" },
        { label: "Large", value: "lg" },
      ],
    },
  ],

  contrastPairs: [{ label: "Label on pill", foreground: "textColor", background: "backgroundColor", when: { key: "variant", equals: "pill" } }],

  presets: [
    { id: "operational", name: "Operational", values: { label: "All systems operational", dotColor: "#16A34A", textColor: "#14532D", backgroundColor: "#F0FDF4", borderColor: "#BBF7D0", pulse: true } },
    { id: "degraded", name: "Degraded", values: { label: "Degraded performance", dotColor: "#D97706", textColor: "#78350F", backgroundColor: "#FFFBEB", borderColor: "#FDE68A", pulse: true } },
    { id: "outage", name: "Outage", values: { label: "Major outage", dotColor: "#DC2626", textColor: "#7F1D1D", backgroundColor: "#FEF2F2", borderColor: "#FECACA", pulse: true } },
    { id: "live", name: "Live", values: { label: "Live", dotColor: "#DC2626", textColor: "#1C1917", variant: "plain", size: "lg" } },
  ],
};
