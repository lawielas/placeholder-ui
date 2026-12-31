import { z } from "zod";

import { hexColor, listOf, requiredText } from "../../shared/schema";
import type { ComponentDefinition } from "../../types";

import { TreeView, treeViewDefaults, type TreeViewConfig } from "./component";

export const treeView: ComponentDefinition<TreeViewConfig> = {
  id: "tree-view",
  name: "Tree View",
  description: "Nested files or categories from a plain list of paths, with arrow keys, type-to-find and guide lines.",
  category: "elements",
  tags: ["tree", "files", "folders", "explorer", "nested", "hierarchy", "outline", "sidebar"],
  schema: z
    .object({
      paths: listOf(requiredText(120, "Write a path, like src/app/page.tsx."), 1, 60, "path"),
      label: requiredText(40),
      openLevels: z.number().int().min(0).max(6),
      showIcons: z.boolean(),
      showLines: z.boolean(),
      indent: z.number().int().min(12).max(32),
      width: z.number().int().min(220).max(560),
      surfaceColor: hexColor,
      textColor: hexColor,
      mutedColor: hexColor,
      accentColor: hexColor,
      borderColor: hexColor,
      borderRadius: z.number().int().min(0).max(24),
    })
    .strict(),
  controls: [
    { key: "label", label: "Name", group: "Content", type: "text", description: "For screen readers." },
    {
      key: "paths",
      label: "Items",
      type: "list",
      group: "Content",
      itemLabel: "Path",
      min: 1,
      max: 60,
      newItem: "docs/guide.md",
      description: "Folders come from the slashes.",
    },
    { key: "openLevels", label: "Open Levels", group: "Content", type: "slider", min: 0, max: 6, step: 1 },
    { key: "showIcons", label: "Icons", group: "Appearance", type: "boolean" },
    { key: "showLines", label: "Guide Lines", group: "Appearance", type: "boolean" },
    { key: "indent", label: "Indent", group: "Shape", type: "slider", min: 12, max: 32, step: 1, unit: "px" },
    { key: "width", label: "Width", group: "Shape", type: "slider", min: 220, max: 560, step: 10, unit: "px" },
    { key: "surfaceColor", label: "Surface", group: "Appearance", type: "color" },
    { key: "textColor", label: "Text", group: "Appearance", type: "color" },
    { key: "mutedColor", label: "Muted Text", group: "Appearance", type: "color" },
    { key: "accentColor", label: "Accent", group: "Appearance", type: "color" },
    { key: "borderColor", label: "Border", group: "Appearance", type: "color" },
    { key: "borderRadius", label: "Corner Radius", group: "Shape", type: "slider", min: 0, max: 24, step: 1, unit: "px" },
  ],
  contrastPairs: [
    { label: "Text", foreground: "textColor", background: "surfaceColor" },
    { label: "Icons", foreground: "mutedColor", background: "surfaceColor", kind: "graphic" },
    { label: "Folders", foreground: "accentColor", background: "surfaceColor", kind: "graphic" },
  ],
  brand: {
    surfaceColor: "surface",
    textColor: "text",
    mutedColor: "muted",
    accentColor: "primary",
    borderColor: "border",
    borderRadius: "radius",
  },
  explainer: {
    summary: "One Tab stop for the whole tree, and the keys people know from their file manager.",
    steps: [
      {
        title: "Arrow keys do the walking",
        body: "Up and Down move between what's visible. Right opens a folder, then goes in; Left closes it, then goes out. Typing the start of a name jumps to it.",
        diagram: "arrow-keys",
      },
    ],
  },
  presets: [
    { group: "Example", id: "files", name: "Files", values: { label: "Project files", paths: treeViewDefaults.paths, openLevels: 2 } },
    {
      group: "Example",
      id: "shop",
      name: "Shop categories",
      values: {
        label: "Categories",
        openLevels: 1,
        paths: ["Home/Kitchen/Pans", "Home/Kitchen/Knives", "Home/Bath/Towels", "Garden/Seeds", "Garden/Tools", "Gift cards"],
      },
    },
    {
      group: "Theme",
      id: "light",
      name: "Light",
      values: { surfaceColor: "#FFFFFF", textColor: "#1C1917", mutedColor: "#57534E", accentColor: "#1D4ED8", borderColor: "#D6D3D1" },
    },
    {
      group: "Theme",
      id: "dark",
      name: "Dark",
      values: { surfaceColor: "#1C1917", textColor: "#F5F5F4", mutedColor: "#A8A29E", accentColor: "#93C5FD", borderColor: "#57534E" },
    },
  ],

  version: "1.0.0",
  dependencies: [],
  styling: "tailwind",
  clientComponent: true,
  component: TreeView,
  defaults: treeViewDefaults,
};
