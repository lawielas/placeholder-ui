import { z } from "zod";

import type { ComponentDefinition } from "../../types";

import { SettingsPanel, settingsPanelDefaults, type SettingsPanelConfig } from "./component";

const hexColor = z.string().regex(/^#[0-9a-fA-F]{6}$/);

export const settingsPanel: ComponentDefinition<SettingsPanelConfig> = {
  id: "settings-panel",
  name: "Settings Panel",
  description: "An account settings page: a profile form, notification switches and a danger zone.",
  category: "blocks",
  tags: ["settings", "account", "profile", "preferences", "form", "notifications", "switch", "saas", "block"],
  version: "1.0.0",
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
      notifications: z
        .string()
        .max(1000)
        .refine((value) => value.split("\n").filter((line) => line.trim()).length <= 8, "Up to 8 notifications, one per line."),
      showDangerZone: z.boolean(),
      saveLabel: z.string().trim().min(1).max(24),
      headingLevel: z.enum(["h1", "h2"]),
      backgroundColor: hexColor,
      textColor: hexColor,
      mutedColor: hexColor,
      accentColor: hexColor,
      accentTextColor: hexColor,
      borderColor: hexColor,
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
      type: "text",
      multiline: true,
      group: "Notifications",
      description: 'One per line: "Label | Description | on or off".',
    },
    { key: "showDangerZone", label: "Danger Zone", type: "boolean", group: "Layout" },
    {
      key: "headingLevel",
      label: "Heading Level",
      type: "select",
      group: "Layout",
      description: "h1 when it's the page's main heading; card titles follow one level down.",
      options: [
        { label: "h2", value: "h2" },
        { label: "h1", value: "h1" },
      ],
    },
    { key: "backgroundColor", label: "Background", type: "color", group: "Appearance" },
    { key: "textColor", label: "Text", type: "color", group: "Appearance" },
    { key: "mutedColor", label: "Muted Text", type: "color", group: "Appearance" },
    { key: "accentColor", label: "Accent", type: "color", group: "Appearance" },
    { key: "accentTextColor", label: "Text on Accent", type: "color", group: "Appearance" },
    { key: "borderColor", label: "Border", type: "color", group: "Appearance" },
    { key: "dangerColor", label: "Danger", type: "color", group: "Appearance" },
    { key: "borderRadius", label: "Corner Radius", type: "slider", group: "Shape", min: 0, max: 24, step: 1, unit: "px" },
  ],

  contrastPairs: [
    { label: "Text", foreground: "textColor", background: "backgroundColor" },
    { label: "Muted text", foreground: "mutedColor", background: "backgroundColor" },
    { label: "Save button", foreground: "accentTextColor", background: "accentColor" },
    { label: "Switch on", foreground: "accentColor", background: "backgroundColor", kind: "graphic" },
    { label: "Switch off outline", foreground: "mutedColor", background: "backgroundColor", kind: "graphic" },
    { label: "Danger", foreground: "dangerColor", background: "backgroundColor", when: { key: "showDangerZone", equals: true } },
  ],

  brand: {
    backgroundColor: "surface",
    textColor: "text",
    mutedColor: "muted",
    accentColor: "primary",
    accentTextColor: "onPrimary",
    borderColor: "border",
    borderRadius: "radius",
  },

  presets: [
    { id: "full", name: "Full", values: { showDangerZone: true } },
    { id: "simple", name: "No danger zone", values: { showDangerZone: false } },
    { group: "Theme", id: "light", name: "Light", values: { backgroundColor: "#FFFFFF", textColor: "#1C1917", mutedColor: "#57534E", accentColor: "#6D28D9", accentTextColor: "#FFFFFF", borderColor: "#E7E5E4", dangerColor: "#B91C1C" } },
    { group: "Theme", id: "dark", name: "Dark", values: { backgroundColor: "#0C0A09", textColor: "#FAFAF9", mutedColor: "#A8A29E", accentColor: "#A78BFA", accentTextColor: "#1C1917", borderColor: "#292524", dangerColor: "#F87171" } },
  ],
};
