import { z } from "zod";

import { hexColor, listOf, requiredText } from "../../shared/schema";
import type { ComponentDefinition } from "../../types";

import { DataTable, dataTableDefaults, type DataTableConfig } from "./component";

export const dataTable: ComponentDefinition<DataTableConfig> = {
  id: "data-table",
  name: "Data Table",
  description:
    "A table you can search, sort and page through. Numbers sort as numbers, and it scrolls in its own frame when space is tight.",
  category: "elements",
  tags: ["table", "data", "grid", "sort", "search", "filter", "pagination", "rows", "columns", "admin"],
  version: "1.0.0",

  dependencies: [],
  styling: "tailwind",
  clientComponent: true,

  component: DataTable,
  defaults: dataTableDefaults,

  schema: z
    .object({
      caption: requiredText(80, "Say what the table shows."),
      columns: listOf(
        z.object({ label: requiredText(32, "Name this column."), align: z.enum(["left", "right"]) }).strict(),
        1,
        8,
        "column",
      ),
      rows: listOf(z.object({ cells: z.array(z.string().max(80)).max(8) }).strict(), 1, 100, "row"),
      searchable: z.boolean(),
      searchLabel: requiredText(40, "Screen readers need a name for the search."),
      sortable: z.boolean(),
      pageSize: z.number().int().min(3).max(50),
      emptyText: requiredText(80, "Say what happens when nothing matches."),
      density: z.enum(["compact", "comfortable"]),
      striped: z.boolean(),
      surfaceColor: hexColor,
      textColor: hexColor,
      mutedColor: hexColor,
      accentColor: hexColor,
      borderColor: hexColor,
      borderRadius: z.number().int().min(0).max(24),
    })
    .strict(),

  controls: [
    {
      key: "caption",
      label: "Caption",
      type: "text",
      group: "Content",
      description: "Read out by screen readers; not shown.",
    },
    {
      key: "columns",
      label: "Columns",
      type: "list",
      group: "Content",
      itemLabel: "Column",
      min: 1,
      max: 8,
      fields: [
        { key: "label", label: "Name", type: "text" },
        {
          key: "align",
          label: "Align",
          type: "select",
          options: [
            { label: "Left", value: "left" },
            { label: "Right (numbers)", value: "right" },
          ],
        },
      ],
      newItem: { label: "New column", align: "left" },
    },
    {
      key: "rows",
      label: "Rows",
      type: "list",
      group: "Content",
      itemLabel: "Row",
      min: 1,
      max: 100,
      fields: [{ key: "cells", label: "Cells", type: "strings", itemLabel: "Cell", max: 8 }],
      newItem: { cells: ["New row"] },
    },
    { key: "searchable", label: "Search", type: "boolean", group: "Behavior" },
    {
      key: "searchLabel",
      label: "Search Label",
      type: "text",
      group: "Behavior",
      visibleWhen: { key: "searchable", equals: true },
    },
    {
      key: "emptyText",
      label: "No Matches Text",
      type: "text",
      group: "Behavior",
      visibleWhen: { key: "searchable", equals: true },
    },
    { key: "sortable", label: "Sort by Column", type: "boolean", group: "Behavior" },
    { key: "pageSize", label: "Rows per Page", type: "slider", group: "Behavior", min: 3, max: 50, step: 1 },
    {
      key: "density",
      label: "Density",
      type: "select",
      group: "Shape",
      options: [
        { label: "Comfortable", value: "comfortable" },
        { label: "Compact", value: "compact" },
      ],
    },
    { key: "striped", label: "Striped Rows", type: "boolean", group: "Appearance" },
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
  ],

  contrastPairs: [
    { label: "Text", foreground: "textColor", background: "surfaceColor" },
    { label: "Muted text", foreground: "mutedColor", background: "surfaceColor" },
    { label: "Sort arrow", foreground: "accentColor", background: "surfaceColor", kind: "graphic" },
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
      id: "invoices",
      name: "Invoices",
      values: {
        caption: "Invoices",
        searchLabel: "Search invoices",
        emptyText: "No invoices match your search.",
        columns: [
          { label: "Client", align: "left" },
          { label: "Status", align: "left" },
          { label: "Due", align: "left" },
          { label: "Amount", align: "right" },
        ],
        rows: [
          { cells: ["Harbor Coffee", "Paid", "2026-03-02", "$1,240.00"] },
          { cells: ["Oak & Iron", "Overdue", "2026-02-18", "$860.50"] },
          { cells: ["Studio Lumen", "Sent", "2026-04-11", "$4,300.00"] },
          { cells: ["Northwind Farms", "Paid", "2026-01-29", "$95.00"] },
          { cells: ["Paper Crane", "Draft", "2026-04-30", "$2,150.75"] },
          { cells: ["Ridge Cycling", "Sent", "2026-03-21", "$640.00"] },
          { cells: ["Salt & Stone", "Paid", "2026-02-05", "$3,075.20"] },
        ],
      },
    },
    {
      group: "Example",
      id: "team",
      name: "Team",
      values: {
        caption: "Team members",
        searchLabel: "Search the team",
        emptyText: "Nobody matches your search.",
        columns: [
          { label: "Name", align: "left" },
          { label: "Team", align: "left" },
          { label: "City", align: "left" },
          { label: "Open tasks", align: "right" },
        ],
        rows: [
          { cells: ["Amara Okafor", "Design", "Lagos", "12"] },
          { cells: ["Diego Fuentes", "Engineering", "Madrid", "31"] },
          { cells: ["Hana Suzuki", "Research", "Osaka", "8"] },
          { cells: ["Lena Vogel", "Marketing", "Berlin", "17"] },
          { cells: ["Priya Raman", "Support", "Chennai", "54"] },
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
        mutedColor: "#6B6560",
        accentColor: "#1D4ED8",
        borderColor: "#E7E5E4",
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
        accentColor: "#93C5FD",
        borderColor: "#44403C",
      },
    },
  ],

  explainer: {
    summary: "Tables are easy to get wrong for people who can't see them. Here's what this one keeps.",
    steps: [
      {
        title: "A real table",
        body: "Header cells and a caption let screen readers say which column and row a cell belongs to. Built from plain boxes, it would be a wall of loose words.",
        diagram: "chart-table",
        code: '<th scope="col" aria-sort="ascending">',
      },
      {
        title: "Changes are announced",
        body: "Searching and paging update a live count, so people know the table changed without looking for it.",
        diagram: "live-region",
        code: '<p role="status">1 to 5 of 7</p>',
      },
    ],
  },
};
