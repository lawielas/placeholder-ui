import { describe, expect, it } from "vitest";

import { filterComponents, normalize, type SearchableComponent } from "./search";

const item = (
  slug: string,
  name: string,
  category: string,
  tags: string[],
  description = "",
): SearchableComponent => ({
  slug,
  name,
  description,
  category,
  categoryLabel: category,
  tags,
});

const items = [
  item("gradient-button", "Gradient Button", "buttons", ["gradient", "cta"], "A two-color button."),
  item("shimmer-button", "Shimmer Button", "buttons", ["animated"], "A light sweep."),
  item("gradient-text", "Gradient Text", "text", ["heading"], "Drifting gradient headline."),
  item("alert", "Alert", "feedback", ["banner", "notification"], "Dismissible message."),
  item("progress-bar", "Progress Bar", "feedback", ["loading", "upload"], "Shows progress."),
];

const slugs = (results: SearchableComponent[]) => results.map((result) => result.slug);

describe("normalize", () => {
  it("lowercases, trims and strips accents", () => {
    expect(normalize("  Café ÜBER ")).toBe("cafe uber");
  });
});

describe("filterComponents", () => {
  it("returns everything in order for an empty query", () => {
    expect(slugs(filterComponents(items, "   ", null))).toEqual(slugs(items));
  });

  it("matches names case-insensitively", () => {
    expect(slugs(filterComponents(items, "ALERT", null))).toEqual(["alert"]);
  });

  it("matches tags and descriptions", () => {
    expect(slugs(filterComponents(items, "upload", null))).toEqual(["progress-bar"]);
    expect(slugs(filterComponents(items, "notif", null))).toEqual(["alert"]);
    expect(slugs(filterComponents(items, "sweep", null))).toEqual(["shimmer-button"]);
  });

  it("requires every term to match", () => {
    expect(slugs(filterComponents(items, "gradient button", null))).toEqual([
      "gradient-button",
    ]);
    expect(filterComponents(items, "gradient zebra", null)).toEqual([]);
  });

  it("ranks name matches above description matches", () => {
    // "gradient" is in both names, and only in the description of nothing else.
    expect(slugs(filterComponents(items, "gradient", null))).toEqual([
      "gradient-button",
      "gradient-text",
    ]);
    // "button" names win over a description-only match.
    const results = slugs(filterComponents(items, "button", null));
    expect(results.slice(0, 2).sort()).toEqual(["gradient-button", "shimmer-button"]);
  });

  it("matches word starts inside names", () => {
    expect(slugs(filterComponents(items, "bar", null))).toEqual(["progress-bar"]);
  });

  it("filters by category, alone or with a query", () => {
    expect(slugs(filterComponents(items, "", "feedback"))).toEqual(["alert", "progress-bar"]);
    expect(slugs(filterComponents(items, "load", "feedback"))).toEqual(["progress-bar"]);
    expect(filterComponents(items, "gradient", "feedback")).toEqual([]);
  });

  it("matches categories by name", () => {
    expect(slugs(filterComponents(items, "feedback", null))).toEqual(["alert", "progress-bar"]);
  });
});
