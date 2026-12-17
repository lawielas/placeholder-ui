import { afterEach, describe, expect, it, vi } from "vitest";

import { readLastStudio, saveLastStudio, subscribeToLastStudio } from "./last-studio";

afterEach(() => {
  localStorage.clear();
  vi.restoreAllMocks();
});

describe("last studio", () => {
  it("remembers the slug and query string", () => {
    saveLastStudio("glass-card", "?blur=20");
    expect(readLastStudio()).toEqual({ slug: "glass-card", search: "?blur=20" });
    saveLastStudio("tabs", "size=lg");
    expect(readLastStudio()).toEqual({ slug: "tabs", search: "?size=lg" });
  });

  it("notifies subscribers", () => {
    const onChange = vi.fn();
    const unsubscribe = subscribeToLastStudio(onChange);
    saveLastStudio("dock", "");
    expect(onChange).toHaveBeenCalledTimes(1);
    unsubscribe();
  });

  it("returns the same object until the value changes", () => {
    saveLastStudio("dock", "");
    expect(readLastStudio()).toBe(readLastStudio());
  });

  it.each([
    ["not json", "{"],
    ["a full URL as the slug", JSON.stringify({ slug: "https://evil.example", search: "" })],
    ["a path in the slug", JSON.stringify({ slug: "../admin", search: "" })],
    ["a search that isn't a query", JSON.stringify({ slug: "dock", search: "//evil.example" })],
    ["a fragment", JSON.stringify({ slug: "dock", search: "?a=1#x" })],
    ["the wrong types", JSON.stringify({ slug: 1, search: null })],
  ])("ignores stored values with %s", (_, raw) => {
    localStorage.setItem("pui:last-studio", raw);
    expect(readLastStudio()).toBeNull();
  });

  it("survives blocked storage", () => {
    vi.spyOn(Storage.prototype, "getItem").mockImplementation(() => {
      throw new Error("blocked");
    });
    vi.spyOn(Storage.prototype, "setItem").mockImplementation(() => {
      throw new Error("blocked");
    });
    expect(() => saveLastStudio("dock", "")).not.toThrow();
    expect(readLastStudio()).toBeNull();
  });
});
