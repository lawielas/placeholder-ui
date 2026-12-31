import { z } from "zod";

import {
  blockBrand,
  blockColorControls,
  blockColorSchema,
  blockContrastPairs,
  headingLevel,
  headingLevelControl,
  radiusControl,
  themePresets,
} from "../../shared/blocks";
import { href, listOf, requiredText } from "../../shared/schema";
import type { ComponentDefinition } from "../../types";

import { TeamSection, teamSectionDefaults, type TeamSectionConfig } from "./component";

export const teamSection: ComponentDefinition<TeamSectionConfig> = {
  id: "team-section",
  name: "Team Section",
  description: "The people behind your product: names, roles, a line about each and ways to reach them.",
  category: "blocks",
  tags: ["team", "about", "people", "staff", "company", "section", "block", "landing page"],
  layout: "block",
  schema: z
    .object({
      members: listOf(
        z
          .object({
            name: requiredText(60, "Name this person."),
            role: z.string().max(60),
            bio: z.string().max(200),
            links: z.array(z.object({ label: requiredText(24), href }).strict()).max(4),
          })
          .strict(),
        1,
        12,
        "person",
      ),
      headingLevel,
      ...blockColorSchema,
      borderRadius: z.number().int().min(0).max(28),
      title: requiredText(80),
      subtitle: z.string().max(200),
      layout: z.enum(["cards", "list"]),
    })
    .strict(),
  controls: [
    { key: "title", label: "Title", group: "Content", type: "text" },
    { key: "subtitle", label: "Subtitle", group: "Content", type: "text", multiline: true },
    {
      key: "members",
      label: "People",
      type: "list",
      group: "Content",
      itemLabel: "Person",
      min: 1,
      max: 12,
      fields: [
        { key: "name", label: "Name", type: "text" },
        { key: "role", label: "Role", type: "text" },
        { key: "bio", label: "About", type: "textarea" },
        { key: "links", label: "Links", type: "links", max: 4 },
      ],
      newItem: { name: "Alex Kim", role: "Research", bio: "Asks the questions nobody else wanted to.", links: [] },
      description: "In your app, give a person a photo to replace their initials.",
    },
    {
      key: "layout",
      label: "Layout",
      group: "Layout",
      type: "select",
      options: [
        { label: "Cards", value: "cards" },
        { label: "List", value: "list" },
      ],
    },
    headingLevelControl("Names"),
    ...blockColorControls,
    radiusControl,
  ],
  contrastPairs: [...blockContrastPairs],
  brand: { ...blockBrand, borderRadius: "radius" },
  presets: [
    { id: "cards", name: "Cards", values: { layout: "cards" } },
    { id: "list", name: "List", values: { layout: "list" } },
    ...themePresets({ accentColor: "#B45309" }, { accentColor: "#FCD34D" }),
  ],

  version: "1.0.0",
  dependencies: [],
  styling: "tailwind",
  clientComponent: false,
  component: TeamSection,
  defaults: teamSectionDefaults,
};
