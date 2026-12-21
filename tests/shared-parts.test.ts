import { describe, expect, it } from "vitest";

import { componentSources } from "@/registry/sources.generated";

/** Blocks share parts in the repo; copied code must still stand alone. */
describe("shared parts are inlined into exported code", () => {
  const entries = Object.entries(componentSources);

  it("never imports anything but React", () => {
    for (const [slug, source] of entries) {
      for (const code of [source.tsx, source.jsx]) {
        const specifiers = [...code.matchAll(/from\s+["']([^"']+)["']/g)].map((match) => match[1]);
        expect(specifiers.filter((specifier) => specifier !== "react" && specifier !== "react-dom"), slug).toEqual([]);
      }
    }
  });

  it("includes each part a block uses, once, and only what it uses", () => {
    const grid = componentSources["feature-grid"].tsx;
    for (const name of ["BlockShell", "SectionHeader", "subHeading", "Icon"]) {
      expect(grid.match(new RegExp(`function ${name}\\b`, "g")), name).toHaveLength(1);
    }
    expect(grid).not.toContain("function BrandMark");
    expect(grid).not.toContain("function safeHref");
    expect(componentSources["site-footer"].tsx).toContain("function BrandMark");
  });

  it("merges React imports into one statement", () => {
    for (const [slug, source] of entries) {
      expect(source.tsx.match(/from "react";/g)?.length ?? 0, slug).toBeLessThanOrEqual(1);
    }
  });
});
