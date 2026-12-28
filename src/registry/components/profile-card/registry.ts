import { z } from "zod";

import { listOf, LOGO_MAX_BYTES, LOGO_TYPES, logoImage, requiredText } from "../../shared/schema";
import { surfaceBrand, surfaceControls, surfacePairs, surfaceSchema, surfaceThemes } from "../../shared/surface";
import type { ComponentDefinition } from "../../types";

import { ProfileCard, profileCardDefaults, type ProfileCardConfig } from "./component";

export const profileCard: ComponentDefinition<ProfileCardConfig> = {
  id: "profile-card",
  name: "Profile Card",
  description: "A person at a glance: photo or initials, what they do, a few numbers and a follow button.",
  category: "cards",
  tags: ["profile", "user", "person", "follow", "team", "social", "avatar", "card"],
  schema: z
    .object({
      photo: logoImage,
      stats: listOf(
        z.object({ label: requiredText(20, "Label this number."), value: requiredText(10, "Add a number.") }).strict(),
        0,
        4,
        "number",
      ),
      ...surfaceSchema,
      name: requiredText(60),
      role: z.string().max(60),
      bio: z.string().max(200),
      followLabel: requiredText(20),
      followingLabel: requiredText(20),
      showCover: z.boolean(),
      align: z.enum(["center", "start"]),
      width: z.number().int().min(260).max(480),
      borderRadius: z.number().int().min(0).max(28),
    })
    .strict(),
  controls: [
    {
      key: "photo",
      label: "Photo",
      type: "image",
      group: "Content",
      accept: LOGO_TYPES,
      maxBytes: LOGO_MAX_BYTES,
      description: "Replaces the initials. In your app, pass the photo's address.",
    },
    { key: "name", label: "Name", group: "Content", type: "text" },
    { key: "role", label: "Role", group: "Content", type: "text" },
    { key: "bio", label: "About", group: "Content", type: "text", multiline: true },
    {
      key: "stats",
      label: "Numbers",
      type: "list",
      group: "Content",
      itemLabel: "Number",
      min: 0,
      max: 4,
      fields: [
        { key: "label", label: "Label", type: "text" },
        { key: "value", label: "Number", type: "text" },
      ],
      newItem: { label: "Projects", value: "27" },
    },
    { key: "followLabel", label: "Button", group: "Content", type: "text" },
    { key: "followingLabel", label: "Button, After", group: "Content", type: "text" },
    { key: "showCover", label: "Cover", group: "Layout", type: "boolean" },
    {
      key: "align",
      label: "Alignment",
      group: "Layout",
      type: "select",
      options: [
        { label: "Center", value: "center" },
        { label: "Left", value: "start" },
      ],
    },
    ...surfaceControls,
    { key: "width", label: "Width", group: "Shape", type: "slider", min: 260, max: 480, step: 10, unit: "px" },
    { key: "borderRadius", label: "Corner Radius", group: "Shape", type: "slider", min: 0, max: 28, step: 1, unit: "px" },
  ],
  contrastPairs: [...surfacePairs],
  brand: { ...surfaceBrand, borderRadius: "radius" },
  presets: [
    { id: "cover", name: "With cover", values: { showCover: true, align: "center" } },
    { id: "plain", name: "Plain", values: { showCover: false, align: "start" } },
    ...surfaceThemes("#6D28D9", "#C4B5FD"),
  ],

  version: "1.0.0",
  dependencies: [],
  styling: "tailwind",
  clientComponent: true,
  component: ProfileCard,
  defaults: profileCardDefaults,
};
