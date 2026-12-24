import { describe, expect, it } from "vitest";

import { buildSearchIndex } from "./search-index";
import { searchSite } from "./site-search";

const index = buildSearchIndex();
const find = (query: string) => searchSite(index, query);

describe("site search", () => {
  it("has one entry per page, each with a title and description", () => {
    expect(new Set(index.map((entry) => entry.href)).size).toBe(index.length);
    for (const entry of index) {
      expect(entry.title, entry.href).not.toBe("");
      expect(entry.description, entry.href).not.toBe("");
    }
  });

  it("lists pages before anything is typed", () => {
    expect(find("  ").map((group) => group.kind)).toEqual(["page"]);
  });

  it("puts the kind with the best match first", () => {
    expect(find("tooltip")[0].entries[0].href).toBe("/components/tooltip");
    expect(find("cobalt")[0].entries[0].href).toBe("/colors/cobalt");
    expect(find("inter").find((group) => group.kind === "font")?.entries[0].href).toBe("/fonts/inter");
  });

  it("finds a color by hex, with or without the #", () => {
    for (const query of ["#1F4FD1", "1f4fd1"]) expect(find(query)[0].entries[0].title).toBe("Cobalt");
  });

  it("caps each kind, so a common word shows several", () => {
    const groups = find("calm");
    expect(groups.length).toBeGreaterThan(2);
    for (const group of groups) expect(group.entries.length).toBeLessThanOrEqual(6);
  });

  it("returns nothing when a word matches nowhere", () => {
    expect(find("tooltip zzzz")).toEqual([]);
  });
});
