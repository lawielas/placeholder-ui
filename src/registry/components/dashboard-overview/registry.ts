import { z } from "zod";

import type { ComponentDefinition } from "../../types";

import { DashboardOverview, dashboardOverviewDefaults, type DashboardOverviewConfig } from "./component";

const hexColor = z.string().regex(/^#[0-9a-fA-F]{6}$/);

export const dashboardOverview: ComponentDefinition<DashboardOverviewConfig> = {
  id: "dashboard-overview",
  name: "Dashboard Overview",
  description: "Stat tiles, a bar chart and an activity feed: the first screen of an admin or SaaS app.",
  category: "blocks",
  tags: ["dashboard", "admin", "analytics", "stats", "kpi", "chart", "activity", "saas", "block"],
  version: "1.0.0",
  layout: "block",

  dependencies: [],
  styling: "tailwind",
  clientComponent: false,

  component: DashboardOverview,
  defaults: dashboardOverviewDefaults,

  schema: z
    .object({
      title: z.string().trim().min(1, "Give the dashboard a title.").max(40),
      subtitle: z.string().max(60),
      stats: z
        .string()
        .max(600)
        .refine((value) => value.split("\n").filter((line) => line.trim()).length <= 4, "Up to 4 stats, one per line."),
      chartTitle: z.string().trim().min(1, "The chart needs a title; screen readers hear it.").max(60),
      chartData: z
        .string()
        .max(600)
        .refine((value) => {
          const pairs = value.split(",").map((pair) => pair.trim()).filter(Boolean);
          return pairs.length >= 2 && pairs.length <= 14 && pairs.every((pair) => /^[^:]{1,12}:\s*\d+(\.\d+)?$/.test(pair));
        }, 'Write 2 to 14 pairs like "Mon: 5200", separated by commas.'),
      valuePrefix: z.string().max(3),
      activityTitle: z.string().max(40),
      activity: z
        .string()
        .max(900)
        .refine((value) => value.split("\n").filter((line) => line.trim()).length <= 6, "Up to 6 items, one per line."),
      showActivity: z.boolean(),
      headingLevel: z.enum(["h1", "h2"]),
      backgroundColor: hexColor,
      textColor: hexColor,
      mutedColor: hexColor,
      accentColor: hexColor,
      borderColor: hexColor,
      goodColor: hexColor,
      badColor: hexColor,
      borderRadius: z.number().int().min(0).max(24),
    })
    .strict(),

  controls: [
    { key: "title", label: "Title", type: "text", group: "Content" },
    { key: "subtitle", label: "Subtitle", type: "text", group: "Content" },
    {
      key: "stats",
      label: "Stats",
      type: "text",
      multiline: true,
      group: "Stats",
      description: 'One per line: "Label | Value | Change". Add "| lower" when going down is good, like churn.',
    },
    { key: "chartTitle", label: "Chart Title", type: "text", group: "Chart" },
    { key: "chartData", label: "Chart Values", type: "text", multiline: true, group: "Chart", description: 'Pairs like "Mon: 5200", separated by commas.' },
    { key: "valuePrefix", label: "Value Prefix", type: "text", group: "Chart", description: "Shown before values, like $." },
    { key: "showActivity", label: "Activity Feed", type: "boolean", group: "Activity" },
    { key: "activityTitle", label: "Activity Title", type: "text", group: "Activity", visibleWhen: { key: "showActivity", equals: true } },
    {
      key: "activity",
      label: "Activity",
      type: "text",
      multiline: true,
      group: "Activity",
      description: 'One per line: "Name | What they did | When".',
      visibleWhen: { key: "showActivity", equals: true },
    },
    {
      key: "headingLevel",
      label: "Heading Level",
      type: "select",
      group: "Layout",
      description: "h1 when it's the page's main heading; section titles follow one level down.",
      options: [
        { label: "h2", value: "h2" },
        { label: "h1", value: "h1" },
      ],
    },
    { key: "backgroundColor", label: "Background", type: "color", group: "Appearance" },
    { key: "textColor", label: "Text", type: "color", group: "Appearance" },
    { key: "mutedColor", label: "Muted Text", type: "color", group: "Appearance" },
    { key: "accentColor", label: "Accent", type: "color", group: "Appearance" },
    { key: "borderColor", label: "Border", type: "color", group: "Appearance" },
    { key: "goodColor", label: "Improvement", type: "color", group: "Appearance" },
    { key: "badColor", label: "Decline", type: "color", group: "Appearance" },
    { key: "borderRadius", label: "Corner Radius", type: "slider", group: "Shape", min: 0, max: 24, step: 1, unit: "px" },
  ],

  contrastPairs: [
    { label: "Text", foreground: "textColor", background: "backgroundColor" },
    { label: "Muted text", foreground: "mutedColor", background: "backgroundColor" },
    { label: "Improvement", foreground: "goodColor", background: "backgroundColor" },
    { label: "Decline", foreground: "badColor", background: "backgroundColor" },
    { label: "Bars", foreground: "accentColor", background: "backgroundColor", kind: "graphic" },
  ],

  brand: {
    backgroundColor: "surface",
    textColor: "text",
    mutedColor: "muted",
    accentColor: "primary",
    borderColor: "border",
    borderRadius: "radius",
  },

  presets: [
    {
      id: "saas",
      name: "SaaS",
      values: (({ title, subtitle, stats, chartTitle, chartData, valuePrefix, activityTitle, activity }) => ({
        title, subtitle, stats, chartTitle, chartData, valuePrefix, activityTitle, activity, showActivity: true,
      }))(dashboardOverviewDefaults),
    },
    {
      id: "store",
      name: "Store",
      values: {
        title: "Store",
        subtitle: "This month",
        stats: "Orders | 3,412 | +6.3%\nRevenue | $212K | +9.8%\nReturns | 1.8% | +0.3% | lower\nAvg. basket | $62 | +2.0%",
        chartTitle: "Orders by week",
        chartData: "W1: 720, W2: 810, W3: 905, W4: 977",
        valuePrefix: "",
        activityTitle: "Latest orders",
        activity: "Order #8812 | 2 items, $124 | Just now\nOrder #8811 | 1 item, $48 | 6m ago\nOrder #8810 | 4 items, $310 | 21m ago",
      },
    },
    { id: "compact", name: "Chart only", values: { showActivity: false } },
    { group: "Theme", id: "light", name: "Light", values: { backgroundColor: "#FFFFFF", textColor: "#1C1917", mutedColor: "#57534E", accentColor: "#6D28D9", borderColor: "#E7E5E4", goodColor: "#15803D", badColor: "#B91C1C" } },
    { group: "Theme", id: "dark", name: "Dark", values: { backgroundColor: "#0C0A09", textColor: "#FAFAF9", mutedColor: "#A8A29E", accentColor: "#A78BFA", borderColor: "#292524", goodColor: "#4ADE80", badColor: "#F87171" } },
  ],
};
