import { describe, expect, it } from "vitest";

import type { ComponentSource } from "@/registry/types";

import { generateComponentCode, generateUsageCode } from "./generate-code";

const source = `import type { ReactNode } from "react";

export const widgetDefaults = {
  // @pui-defaults-start
  label: "Hello",
  size: 12,
  // @pui-defaults-end
};

export function Widget() {
  return null;
}
`;

describe("generateComponentCode", () => {
  it("replaces the marked defaults block and removes the markers", () => {
    const code = generateComponentCode(source, { label: "Bye", size: 20 });

    expect(code).toContain(`  label: "Bye",\n  size: 20,\n};`);
    expect(code).not.toContain("@pui-defaults");
    expect(code).not.toContain('"Hello"');
  });

  it("leaves everything outside the markers untouched", () => {
    const code = generateComponentCode(source, { label: "Hello", size: 12 });
    const withoutMarkers = source
      .split("\n")
      .filter((line) => !line.includes("@pui-defaults"))
      .join("\n");

    expect(code).toBe(withoutMarkers);
  });

  it("serializes strings as inert literals", () => {
    const nasty = `"; alert(1); "\\ </script> \${process.env.SECRET}\n\`x\``;
    const code = generateComponentCode(source, { label: nasty, size: 1 });

    expect(code).toContain(`label: ${JSON.stringify(nasty)},`);
    // Parsing the literal back yields exactly the original value.
    const literal = code.match(/label: (.*),\n/)?.[1] ?? "";
    expect(JSON.parse(literal)).toBe(nasty);
  });

  it("serializes booleans and numbers", () => {
    const code = generateComponentCode(source, { on: false, size: -1.5 });
    expect(code).toContain("  on: false,");
    expect(code).toContain("  size: -1.5,");
  });

  it("keeps the component's own order of settings, whatever order the config has", () => {
    const code = generateComponentCode(source, { size: 20, label: "Bye" });
    expect(code).toContain(`  label: "Bye",\n  size: 20,\n};`);
  });

  it("quotes keys that are not valid identifiers", () => {
    const code = generateComponentCode(source, { "data-x": "y" });
    expect(code).toContain(`  "data-x": "y",`);
  });

  it("rejects non-finite numbers", () => {
    expect(() => generateComponentCode(source, { size: NaN })).toThrow();
    expect(() => generateComponentCode(source, { size: Infinity })).toThrow();
  });

  it("throws when the markers are missing", () => {
    expect(() =>
      generateComponentCode("export const x = {};", { a: 1 }),
    ).toThrow(/markers/);
  });

  it('adds "use client" once for client components', () => {
    const code = generateComponentCode(source, { a: 1 }, { clientComponent: true });
    expect(code.startsWith('"use client";\n\n')).toBe(true);

    const alreadyClient = generateComponentCode(
      `"use client";\n\n${source}`,
      { a: 1 },
      { clientComponent: true },
    );
    expect(alreadyClient.match(/"use client"/g)).toHaveLength(1);
  });

  it('does not add "use client" for server-safe components', () => {
    const code = generateComponentCode(source, { a: 1 });
    expect(code).not.toContain("use client");
  });
});

describe("generateUsageCode", () => {
  it("imports and renders the exported component", () => {
    const usage = generateUsageCode({
      fileName: "my-widget",
      exportName: "MyWidget",
      tsx: "",
      jsx: "",
    } satisfies ComponentSource);

    expect(usage).toContain('import { MyWidget } from "./my-widget";');
    expect(usage).toContain("return <MyWidget />;");
  });
});

describe("list values", () => {
  const source = 'const defaults = {\n  // @pui-defaults-start\n  a: 1,\n  // @pui-defaults-end\n};\n';

  it("writes short string lists on one line and rows as objects", () => {
    const code = generateComponentCode(source, {
      tabs: ["One", "Two"],
      rows: [{ title: 'Say "hi"', on: true, values: [1, 2] }],
    });
    expect(code).toContain('tabs: ["One", "Two"],');
    expect(code).toContain('{ title: "Say \\"hi\\"", on: true, values: [1, 2] },');
  });

  it("escapes strings inside lists like any other value", () => {
    const code = generateComponentCode(source, { items: ["</script>${x}`"] });
    expect(code).toContain('items: ["</script>${x}`"]');
    expect(() => new Function(code.replace("const defaults =", "return"))).not.toThrow();
  });
});
