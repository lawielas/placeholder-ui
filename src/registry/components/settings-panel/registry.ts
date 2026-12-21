import { z } from "zod";

import { blockBrand, headingLevel, headingLevelControl, themePresets } from "../../shared/blocks";
import { hexColor, listOf, requiredText } from "../../shared/schema";
import type { ComponentDefinition } from "../../types";

import { SettingsPanel, settingsPanelDefaults, type SettingsPanelConfig } from "./component";

export const settingsPanel: ComponentDefinition<SettingsPanelConfig> = {
  id: "settings-panel",
  name: "Settings Panel",
  description: "An account settings page: a profile form, notification switches and a danger zone.",
  category: "blocks",
  tags: ["settings", "account", "profile", "preferences", "form", "notifications", "switch", "saas", "block"],
  version: "1.1.0",
  layout: "block",

  dependencies: [],
  styling: "tailwind",
  clientComponent: true,

  component: SettingsPanel,
  defaults: settingsPanelDefaults,

  schema: z
    .object({
      title: z.string().trim().min(1, "Give the page a title.").max(40),
      description: z.string().max(120),
      name: z.string().max(60),
      email: z.string().max(80),
      bio: z.string().max(240),
      notifications: listOf(z.object({ label: requiredText(40, "Name this setting."), hint: z.string().max(100), on: z.boolean() }).strict(), 0, 8, "notification"),
      showDangerZone: z.boolean(),
      saveLabel: z.string().trim().min(1).max(24),
      headingLevel,
      backgroundColor: hexColor,
      textColor: hexColor,
      mutedColor: hexColor,
      accentColor: hexColor,
      accentTextColor: hexColor,
      borderColor: hexColor,
      fieldBorderColor: hexColor,
      dangerColor: hexColor,
      borderRadius: z.number().int().min(0).max(24),
    })
    .strict(),

  controls: [
    { key: "title", label: "Title", type: "text", group: "Content" },
    { key: "description", label: "Description", type: "text", group: "Content" },
    { key: "saveLabel", label: "Save Button", type: "text", group: "Content" },
    { key: "name", label: "Name", type: "text", group: "Profile", description: "The starting value; people edit it in the form." },
    { key: "email", label: "Email", type: "text", group: "Profile" },
    { key: "bio", label: "Bio", type: "text", multiline: true, group: "Profile" },
    {
      key: "notifications",
      label: "Notifications",
      type: "list",
      group: "Content",
      itemLabel: "Switch",
      min: 0,
      max: 8,
      fields: [
        { key: "label", label: "Label", type: "text" },
        { key: "hint", label: "Hint", type: "text" },
        { key: "on", label: "On at first", type: "boolean" },
      ],
      newItem: { label: "Security alerts", hint: "When someone signs in from a new device", on: true },
    },
    { key: "showDangerZone", label: "Danger Zone", type: "boolean", group: "Layout" },
    headingLevelControl("h1 when it's the page's main heading; card titles"),
    { key: "backgroundColor", label: "Background", type: "color", group: "Appearance" },
    { key: "textColor", label: "Text", type: "color", group: "Appearance" },
    { key: "mutedColor", label: "Muted Text", type: "color", group: "Appearance" },
    { key: "accentColor", label: "Accent", type: "color", group: "Appearance" },
    { key: "accentTextColor", label: "Text on Accent", type: "color", group: "Appearance" },
    { key: "borderColor", label: "Card Border", type: "color", group: "Appearance" },
    { key: "fieldBorderColor", label: "Field Border", type: "color", group: "Appearance", description: "Needs 3:1 against the background so fields are visible." },
    { key: "dangerColor", label: "Danger", type: "color", group: "Appearance" },
    { key: "borderRadius", label: "Corner Radius", type: "slider", group: "Shape", min: 0, max: 24, step: 1, unit: "px" },
  ],

  contrastPairs: [
    { label: "Text", foreground: "textColor", background: "backgroundColor" },
    { label: "Muted text", foreground: "mutedColor", background: "backgroundColor" },
    { label: "Save button", foreground: "accentTextColor", background: "accentColor" },
    { label: "Switch on", foreground: "accentColor", background: "backgroundColor", kind: "graphic" },
    { label: "Switch off outline", foreground: "mutedColor", background: "backgroundColor", kind: "graphic" },
    { label: "Field borders", foreground: "fieldBorderColor", background: "backgroundColor", kind: "graphic" },
    { label: "Danger", foreground: "dangerColor", background: "backgroundColor", when: { key: "showDangerZone", equals: true } },
  ],

  brand: { ...blockBrand, accentTextColor: "onPrimary", borderRadius: "radius" },

  presets: [
    { id: "full", name: "Full", values: { showDangerZone: true } },
    { id: "simple", name: "No danger zone", values: { showDangerZone: false } },
    ...themePresets({ accentTextColor: "#FFFFFF", fieldBorderColor: "#78716C", dangerColor: "#B91C1C" }, { accentTextColor: "#1C1917", fieldBorderColor: "#78716C", dangerColor: "#F87171" }),
  ],
};
