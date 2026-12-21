import { z } from "zod";

import { blockBrand, blockColorControls, blockColorSchema, headingLevel, headingLevelControl, themePresets } from "../../shared/blocks";
import { hexColor, listOf, requiredText } from "../../shared/schema";
import type { ComponentDefinition } from "../../types";

import { DashboardOverview, dashboardOverviewDefaults, type DashboardOverviewConfig } from "./component";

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
      stats: listOf(z.object({ label: requiredText(30, "Name this stat."), value: requiredText(16, "Give it a value."), change: z.string().max(12), lowerIsBetter: z.boolean() }).strict(), 1, 4, "stat"),
      chartTitle: z.string().trim().min(1, "The chart needs a title; screen readers hear it.").max(60),
      chartData: listOf(z.object({ label: requiredText(12, "Label this bar."), value: z.number({ error: "Enter a number." }).min(0, "Values can't be negative.") }).strict(), 2, 14, "bar"),
      valuePrefix: z.string().max(3),
      activityTitle: z.string().max(40),
      activity: listOf(z.object({ name: requiredText(40, "Say who did it."), action: requiredText(80, "Say what they did."), time: z.string().max(20) }).strict(), 0, 6, "entry"),
      showActivity: z.boolean(),
      headingLevel,
      ...blockColorSchema,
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
      type: "list",
      group: "Stats",
      itemLabel: "Stat",
      min: 1,
      max: 4,
      fields: [
        { key: "label", label: "Label", type: "text" },
        { key: "value", label: "Value", type: "text", placeholder: "$48.2K" },
        { key: "change", label: "Change", type: "text", placeholder: "+12%", description: "Starts with + or −; colored good or bad." },
        { key: "lowerIsBetter", label: "Going down is good (like churn)", type: "boolean" },
      ],
      newItem: { label: "Signups", value: "1,204", change: "+8%", lowerIsBetter: false },
    },
    { key: "chartTitle", label: "Chart Title", type: "text", group: "Chart" },
    {
      key: "chartData",
      label: "Chart Values",
      type: "list",
      group: "Chart",
      itemLabel: "Bar",
      min: 2,
      max: 14,
      fields: [
        { key: "label", label: "Label", type: "text" },
        { key: "value", label: "Value", type: "number", min: 0 },
      ],
      newItem: { label: "Mon", value: 5000 },
    },
    { key: "valuePrefix", label: "Value Prefix", type: "text", group: "Chart", description: "Shown before values, like $." },
    { key: "showActivity", label: "Activity Feed", type: "boolean", group: "Activity" },
    { key: "activityTitle", label: "Activity Title", type: "text", group: "Activity", visibleWhen: { key: "showActivity", equals: true } },
    {
      key: "activity",
      label: "Activity",
      type: "list",
      group: "Activity",
      itemLabel: "Entry",
      min: 0,
      max: 6,
      fields: [
        { key: "name", label: "Who", type: "text" },
        { key: "action", label: "What they did", type: "text" },
        { key: "time", label: "When", type: "text", placeholder: "2h ago" },
      ],
      newItem: { name: "Sam Lee", action: "joined the workspace", time: "Just now" },
    },
    headingLevelControl("h1 when it's the page's main heading; section titles"),
    ...blockColorControls,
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

  brand: { ...blockBrand, borderRadius: "radius" },

  explainer: {
    summary: "Stats, a bar chart and an activity feed, with the chart's numbers available as a table.",
    steps: [
      {
        title: "Numbers, not just bars",
        body: "The chart is decorative to screen readers; a visually hidden table holds the same labels and values, so nobody misses the data.",
        diagram: "chart-table",
      },
      {
        title: "Change you can read",
        body: "Each stat's change is colored good or bad, shows an arrow, and tells screen readers “up” or “down” and whether that's an improvement, so color is never the only signal. Mark stats like churn where going down is good.",
        diagram: "live-region",
      },
      {
        title: "Lays out by its own width",
        body: "Container queries, not screen size, decide how the stats, chart and feed are arranged, so it fits a sidebar or a full-width page the same way.",
        diagram: "container-query",
      },
    ],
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
        stats: [
          { label: "Orders", value: "3,412", change: "+6.3%", lowerIsBetter: false },
          { label: "Revenue", value: "$212K", change: "+9.8%", lowerIsBetter: false },
          { label: "Returns", value: "1.8%", change: "+0.3%", lowerIsBetter: true },
          { label: "Avg. basket", value: "$62", change: "+2.0%", lowerIsBetter: false },
        ],
        chartTitle: "Orders by week",
        chartData: [
          { label: "W1", value: 720 },
          { label: "W2", value: 810 },
          { label: "W3", value: 905 },
          { label: "W4", value: 977 },
        ],
        valuePrefix: "",
        activityTitle: "Latest orders",
        activity: [
          { name: "Order #8812", action: "2 items, $124", time: "Just now" },
          { name: "Order #8811", action: "1 item, $48", time: "6m ago" },
          { name: "Order #8810", action: "4 items, $310", time: "21m ago" },
        ],
      },
    },
    { id: "compact", name: "Chart only", values: { showActivity: false } },
    ...themePresets({ goodColor: "#15803D", badColor: "#B91C1C" }, { goodColor: "#4ADE80", badColor: "#F87171" }),
  ],
};
