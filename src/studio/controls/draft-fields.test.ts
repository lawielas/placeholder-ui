import { describe, expect, it } from "vitest";

import { normalizeNumber } from "./draft-fields";

describe("normalizeNumber", () => {
  it("clamps into range", () => {
    expect(normalizeNumber(-5, 0, 100, 1)).toBe(0);
    expect(normalizeNumber(500, 0, 100, 1)).toBe(100);
  });

  it("snaps to the nearest step counted from min", () => {
    expect(normalizeNumber(333, 100, 800, 10)).toBe(330);
    expect(normalizeNumber(336, 100, 800, 10)).toBe(340);
    expect(normalizeNumber(7, 5, 100, 5)).toBe(5);
  });

  it("never snaps above max", () => {
    expect(normalizeNumber(99, 0, 99, 10)).toBe(90);
  });

  it("avoids floating point noise with fractional steps", () => {
    expect(normalizeNumber(0.30000000000000004, 0, 1, 0.1)).toBe(0.3);
  });
});
