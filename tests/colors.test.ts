import { describe, expect, it } from "vitest";

import { distance, hexToOklch, oklchToHex, shades } from "@/colors/color-math";
import { COLORS, getColor } from "@/colors/colors";
import { FAMILY_INFO } from "@/colors/families";
import { colorToKit, paletteToKit } from "@/colors/kit";
import { PALETTES } from "@/colors/palettes";
import { AUDIENCES, FAMILIES, FEELINGS, INDUSTRIES } from "@/colors/types";
import { matchPalettes } from "@/colors/wizard";
import { contrastRatio } from "@/lib/contrast";
import { brandKitSchema } from "@/studio/brand-kit";

const feelingIds = new Set<string>(FEELINGS.map((f) => f.id));

describe("color registry", () => {
  it("has unique, URL-safe slugs and unique names", () => {
    const slugs = COLORS.map((c) => c.slug);
    expect(new Set(slugs).size).toBe(slugs.length);
    expect(new Set(COLORS.map((c) => c.name)).size).toBe(COLORS.length);
    for (const slug of slugs) expect(slug).toMatch(/^[a-z]+(-[a-z]+)*$/);
    // These are pages under /colors, so no color can use them.
    for (const reserved of ["brands", "wizard"])
      expect(slugs).not.toContain(reserved);
  });

  it.each(COLORS.map((c) => [c.slug, c] as const))("%s is complete", (_, c) => {
    expect(c.hex).toMatch(/^#[0-9A-F]{6}$/);
    expect(c.description.length).toBeGreaterThan(20);
    expect(c.description.endsWith(".")).toBe(true);
    expect(c.feelings.length).toBeGreaterThanOrEqual(2);
    for (const feeling of c.feelings)
      expect(feelingIds.has(feeling)).toBe(true);
    expect(c.companions).toHaveLength(3);
    for (const companion of c.companions) {
      expect(getColor(companion), `${c.slug} → ${companion}`).toBeDefined();
      expect(companion).not.toBe(c.slug);
    }
  });

  it("has no two colors that look the same", () => {
    const close: string[] = [];
    COLORS.forEach((a, i) =>
      COLORS.slice(i + 1).forEach((b) => {
        if (distance(a.hex, b.hex) < 3) close.push(`${a.slug} ~ ${b.slug}`);
      }),
    );
    expect(close).toEqual([]);
  });

  it("has colors in every family, and every family is described", () => {
    for (const family of FAMILIES) {
      expect(
        COLORS.filter((c) => c.family === family.id).length,
      ).toBeGreaterThanOrEqual(8);
      expect(FAMILY_INFO[family.id].culture.length).toBeGreaterThan(20);
    }
  });
});

describe("color math", () => {
  it("round-trips through OKLCH", () => {
    for (const c of COLORS)
      expect(distance(oklchToHex(hexToOklch(c.hex)), c.hex)).toBeLessThan(0.5);
  });

  it("makes 11 shades from light to dark", () => {
    const scale = shades("#7C3AED");
    expect(scale.map((s) => s.step)).toEqual([
      50, 100, 200, 300, 400, 500, 600, 700, 800, 900, 950,
    ]);
    const lightness = scale.map((s) => hexToOklch(s.hex).l);
    expect([...lightness].sort((a, b) => b - a)).toEqual(lightness);
  });
});

describe("palettes", () => {
  it("have unique slugs", () => {
    expect(new Set(PALETTES.map((p) => p.slug)).size).toBe(PALETTES.length);
  });

  it.each(PALETTES.map((p) => [p.slug, p] as const))(
    "%s is complete and readable",
    (_, p) => {
      const hex = (slug: string) => getColor(slug)!.hex;
      for (const slug of [p.base, p.support, p.accent, p.text])
        expect(getColor(slug), slug).toBeDefined();
      expect(p.proportions.reduce((a, b) => a + b, 0)).toBe(100);
      expect(p.proportions[0]).toBeGreaterThan(p.proportions[1]);
      expect(p.proportions[1]).toBeGreaterThan(p.proportions[2]);
      expect(p.why.length).toBeGreaterThan(60);
      // Text reads on the base, and the accent stands out from it.
      expect(contrastRatio(hex(p.text), hex(p.base))).toBeGreaterThanOrEqual(
        4.5,
      );
      expect(contrastRatio(hex(p.accent), hex(p.base))).toBeGreaterThanOrEqual(
        3,
      );
      for (const feeling of p.feelings)
        expect(feelingIds.has(feeling)).toBe(true);
      for (const industry of p.industries)
        expect(INDUSTRIES.some((i) => i.id === industry)).toBe(true);
      for (const audience of p.audiences)
        expect(AUDIENCES.some((a) => a.id === audience)).toBe(true);
    },
  );

  it("cover every industry and audience at least twice", () => {
    for (const { id } of INDUSTRIES)
      expect(
        PALETTES.filter((p) => p.industries.includes(id)).length,
        id,
      ).toBeGreaterThanOrEqual(2);
    for (const { id } of AUDIENCES)
      expect(
        PALETTES.filter((p) => p.audiences.includes(id)).length,
        id,
      ).toBeGreaterThanOrEqual(2);
  });
});

describe("brand kits from colors", () => {
  const checks = (kit: ReturnType<typeof paletteToKit>) =>
    (["light", "dark"] as const).flatMap((mode) => {
      const k = kit[mode];
      return [
        [mode, "primary on surface", contrastRatio(k.primary, k.surface), 3],
        [mode, "on primary", contrastRatio(k.onPrimary, k.primary), 4.5],
        [mode, "text", contrastRatio(k.text, k.surface), 4.5],
        [mode, "muted", contrastRatio(k.muted, k.surface), 4.5],
      ] as const;
    });

  it.each(PALETTES.map((p) => [p.slug, p] as const))(
    "%s makes a valid kit that passes AA in both modes",
    (_, p) => {
      const kit = paletteToKit(p);
      expect(brandKitSchema.safeParse(kit).success).toBe(true);
      for (const [mode, name, ratio, target] of checks(kit))
        expect(ratio, `${mode} ${name}`).toBeGreaterThanOrEqual(target);
      // The mode it was designed for keeps its own colors.
      expect(kit[p.mode].surface).toBe(getColor(p.base)!.hex);
    },
  );

  it("makes a passing kit from every single color", () => {
    for (const c of COLORS) {
      const kit = colorToKit(c.hex);
      expect(brandKitSchema.safeParse(kit).success, c.slug).toBe(true);
      for (const [mode, name, ratio, target] of checks(kit))
        expect(ratio, `${c.slug} ${mode} ${name}`).toBeGreaterThanOrEqual(
          target,
        );
    }
  });
});

describe("wizard", () => {
  it("narrows with each answer and explains the picks", () => {
    const all = matchPalettes({ feelings: [] }).matches.length;
    const food = matchPalettes({ industry: "food", feelings: [] }).matches;
    expect(food.length).toBeLessThan(all);
    expect(food.every((m) => m.palette.industries.includes("food"))).toBe(true);
    const cozy = matchPalettes({
      industry: "food",
      feelings: ["friendly"],
      boldness: 2,
    }).matches;
    expect(cozy[0].palette.slug).toBe("sunday-kitchen");
    expect(cozy[0].reasons).toEqual([
      "suits food and drink",
      "feels friendly",
      "is balanced",
    ]);
  });

  it("skips an answer that would leave nothing, and says so", () => {
    const { matches, skipped } = matchPalettes({
      industry: "kids",
      feelings: [],
      mode: "dark",
    });
    expect(matches.length).toBeGreaterThan(0);
    expect(skipped).toEqual(["is designed dark first"]);
  });
});
