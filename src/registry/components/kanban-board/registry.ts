import { z } from "zod";

import { hexColor, listOf, requiredText } from "../../shared/schema";
import { surfaceBrand, surfaceControls, surfacePairs, surfaceSchema, surfaceThemes } from "../../shared/surface";
import type { ComponentDefinition } from "../../types";

import { KanbanBoard, kanbanBoardDefaults, type KanbanBoardConfig } from "./component";

export const kanbanBoard: ComponentDefinition<KanbanBoardConfig> = {
  id: "kanban-board",
  name: "Kanban Board",
  description: "Columns of cards to drag, tap or move by keyboard. Every move is announced and focus stays on the card.",
  category: "elements",
  tags: ["kanban", "board", "tasks", "drag and drop", "columns", "project", "cards", "todo"],
  schema: z
    .object({
      columns: listOf(
        z.object({ title: requiredText(24, "Name this column."), color: hexColor, cards: z.array(requiredText(80)).max(12) }).strict(),
        2,
        5,
        "column",
      ),
      ...surfaceSchema,
      label: requiredText(40),
      addLabel: z.string().max(24),
      columnColor: hexColor,
      borderRadius: z.number().int().min(0).max(24),
    })
    .strict(),
  controls: [
    { key: "label", label: "Name", group: "Content", type: "text", description: "For screen readers." },
    {
      key: "columns",
      label: "Columns",
      type: "list",
      group: "Content",
      itemLabel: "Column",
      min: 2,
      max: 5,
      fields: [
        { key: "title", label: "Title", type: "text" },
        { key: "color", label: "Color", type: "color" },
        { key: "cards", label: "Cards", type: "strings", itemLabel: "Card", max: 12 },
      ],
      newItem: { title: "Later", color: "#7C3AED", cards: [] },
    },
    { key: "addLabel", label: "Add Button", group: "Content", type: "text", description: "Leave empty to hide it." },
    ...surfaceControls,
    { key: "columnColor", label: "Columns", group: "Appearance", type: "color" },
    { key: "borderRadius", label: "Corner Radius", group: "Shape", type: "slider", min: 0, max: 24, step: 1, unit: "px" },
  ],
  contrastPairs: [
    ...surfacePairs,
    { label: "Text on columns", foreground: "textColor", background: "columnColor" },
    { label: "Muted text on columns", foreground: "mutedColor", background: "columnColor" },
  ],
  brand: { ...surfaceBrand, borderRadius: "radius" },
  explainer: {
    summary: "Drag and drop that doesn't need dragging.",
    steps: [
      {
        title: "Three ways to move a card",
        body: "Drag it, tap its arrow buttons, or stay on those buttons and use Up and Down. Focus travels with the card, so you can keep going.",
        diagram: "arrow-keys",
      },
      {
        title: "Moves are announced",
        body: "“Fix focus in the menu: Done, 1 of 2.” People who can't see the card land hear where it went.",
        diagram: "live-region",
      },
    ],
  },
  presets: [
    { group: "Example", id: "launch", name: "Launch", values: { label: "Launch plan", columns: kanbanBoardDefaults.columns } },
    {
      group: "Example",
      id: "hiring",
      name: "Hiring",
      values: {
        label: "Hiring",
        columns: [
          { title: "Applied", color: "#64748B", cards: ["Rosa Lind", "Omar Haddad"] },
          { title: "Interview", color: "#7C3AED", cards: ["Mei Tanaka"] },
          { title: "Offer", color: "#16A34A", cards: [] },
        ],
      },
    },
    ...surfaceThemes("#1D4ED8", "#93C5FD", { columnColor: "#F5F5F4" }, { surfaceColor: "#292524", columnColor: "#1C1917" }),
  ],

  version: "1.0.0",
  dependencies: [],
  styling: "tailwind",
  clientComponent: true,
  component: KanbanBoard,
  defaults: kanbanBoardDefaults,
};
