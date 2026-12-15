import { describe, expect, it } from "vitest";

import {
  checkContrast,
  contrastRatio,
  formatRatio,
  parseHex,
  suggestForeground,
  toHex,
} from "./contrast";

describe("parseHex / toHex", () => {
  it("parses six-digit hex with or without #", () => {
    expect(parseHex("#FF8000")).toEqual([255, 128, 0]);
    expect(parseHex("ff8000")).toEqual([255, 128, 0]);
  });

  it("rejects anything else", () => {
    expect(parseHex("#FFF")).toBeNull();
    expect(parseHex("red")).toBeNull();
    expect(parseHex("#GGGGGG")).toBeNull();
  });

  it("formats uppercase hex and clamps channels", () => {
    expect(toHex([255, 128, 0])).toBe("#FF8000");
    expect(toHex([300, -5, 15.6])).toBe("#FF0010");
  });
});

describe("contrastRatio", () => {
  it("matches the WCAG extremes", () => {
    expect(contrastRatio("#000000", "#FFFFFF")).toBeCloseTo(21, 5);
    expect(contrastRatio("#777777", "#777777")).toBeCloseTo(1, 5);
  });

  it("matches known reference values", () => {
    // Values from the WebAIM contrast checker.
    expect(contrastRatio("#767676", "#FFFFFF")).toBeCloseTo(4.54, 2);
    expect(contrastRatio("#6D28D9", "#FFFFFF")).toBeCloseTo(7.1, 1);
  });

  it("is symmetric", () => {
    expect(contrastRatio("#123456", "#ABCDEF")).toBe(contrastRatio("#ABCDEF", "#123456"));
  });

  it("returns 1 for unparseable colors", () => {
    expect(contrastRatio("nope", "#FFFFFF")).toBe(1);
  });
});

describe("checkContrast", () => {
  it("applies the normal-text thresholds", () => {
    // #777777 on white is ~4.48: just under AA.
    expect(checkContrast("#777777", "#FFFFFF")).toMatchObject({ aa: false, aaa: false });
    expect(checkContrast("#767676", "#FFFFFF")).toMatchObject({ aa: true, aaa: false });
    expect(checkContrast("#000000", "#FFFFFF")).toMatchObject({ aa: true, aaa: true });
  });

  it("applies the large-text thresholds", () => {
    expect(checkContrast("#949494", "#FFFFFF", true)).toMatchObject({ aa: true, aaa: false });
  });
});

describe("formatRatio", () => {
  it("rounds down so a failing ratio never displays as passing", () => {
    expect(formatRatio(4.4999)).toBe("4.49:1");
    expect(formatRatio(21)).toBe("21.00:1");
  });
});

describe("suggestForeground", () => {
  it("keeps a color that already passes", () => {
    expect(suggestForeground("#000000", "#FFFFFF")).toBe("#000000");
  });

  it("finds a passing color close to the original", () => {
    const suggestion = suggestForeground("#AAAAAA", "#FFFFFF")!;

    expect(contrastRatio(suggestion, "#FFFFFF")).toBeGreaterThanOrEqual(4.5);
    // Darkened just enough, not jumped to black.
    expect(contrastRatio(suggestion, "#FFFFFF")).toBeLessThan(4.7);
  });

  it("lightens on dark backgrounds", () => {
    const suggestion = suggestForeground("#333333", "#000000")!;
    expect(contrastRatio(suggestion, "#000000")).toBeGreaterThanOrEqual(4.5);
    expect(parseHex(suggestion)![0]).toBeGreaterThan(0x33);
  });

  it("supports the AAA target", () => {
    const suggestion = suggestForeground("#6D28D9", "#EDE9FE", 7)!;
    expect(contrastRatio(suggestion, "#EDE9FE")).toBeGreaterThanOrEqual(7);
  });

  it("returns null for invalid input", () => {
    expect(suggestForeground("red", "#FFFFFF")).toBeNull();
  });
});
