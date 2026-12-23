/**
 * Contract checks for every registry entry. Adding a component automatically
 * adds it to these tests, so a broken definition fails CI instead of the studio.
 */
import { describe, expect, it } from "vitest";

import { categories } from "@/config/categories";
import { checkContrast, formatRatio } from "@/lib/contrast";
import { registry } from "@/registry/index.generated";
import { componentSources } from "@/registry/sources.generated";

import { customizedConfig } from "./helpers";

const entries = Object.entries(registry);

const VALUE_TYPE = {
  text: "string",
  color: "string",
  select: "string",
  slider: "number",
  number: "number",
  boolean: "boolean",
  icon: "string",
  image: "string",
  list: "object",
} as const;

it("registry is not empty", () => {
  expect(entries.length).toBeGreaterThan(0);
});

describe.each(entries)("%s", (slug, definition) => {
  const accepts = (patch: Record<string, unknown>) =>
    definition.schema.safeParse({ ...definition.defaults, ...patch }).success;

  it("id matches its slug", () => {
    expect(definition.id).toBe(slug);
  });

  it("uses a known category and has search tags", () => {
    expect(categories.map((category) => category.id)).toContain(
      definition.category,
    );
    expect(definition.tags.length).toBeGreaterThan(0);
  });

  it("has a generated source whose export matches the component", () => {
    const source = componentSources[slug];
    expect(source).toBeDefined();
    expect(source.exportName).toBe(definition.component.name);
  });

  it("starts with \"use client\" exactly when it's marked as a client component", () => {
    // Only the Next.js build would notice otherwise.
    expect(componentSources[slug].tsx.startsWith('"use client"')).toBe(definition.clientComponent);
  });

  it("defaults pass the schema", () => {
    expect(definition.schema.safeParse(definition.defaults).success).toBe(true);
  });

  it("presets pass the schema and have unique ids", () => {
    const ids = definition.presets.map((preset) => preset.id);
    expect(new Set(ids).size).toBe(ids.length);

    for (const preset of definition.presets) {
      expect(accepts(preset.values), `preset "${preset.id}"`).toBe(true);
    }
  });

  it("maps brand tokens only to matching settings", () => {
    for (const [key, token] of Object.entries(definition.brand ?? {})) {
      const value = (definition.defaults as Record<string, unknown>)[key];
      const control = definition.controls.find((item) => item.key === key);
      expect(control, `${key} needs a control`).toBeDefined();
      if (token === "radius") {
        expect(typeof value, `${key} (radius) must be a number`).toBe("number");
        expect(["slider", "number"]).toContain(control!.type);
      } else {
        expect(value, `${key} (${token}) must be a hex color`).toMatch(/^#[0-9a-fA-F]{6}$/);
        expect(control!.type).toBe("color");
      }
    }
  });

  it("pairs a Dark theme preset with a Light one to go back to", () => {
    const dark = definition.presets.find((preset) => preset.id === "dark");
    if (!dark) return;
    const light = definition.presets.find((preset) => preset.id === "light");
    expect(light, "a Dark preset needs a Light preset").toBeDefined();
    expect(light!.group).toBe(dark.group);
    // Light sets back everything Dark changes.
    expect(Object.keys(light!.values).sort()).toEqual(expect.arrayContaining(Object.keys(dark.values).sort()));
  });

  it("doesn't name a setting after a reserved React prop", () => {
    // The studio passes every setting as a prop: a "style" setting would
    // arrive as React's style prop and break rendering.
    const reserved = ["style", "className", "children", "key", "ref", "dangerouslySetInnerHTML"];
    expect(Object.keys(definition.defaults).filter((key) => reserved.includes(key))).toEqual([]);
  });

  it("has exactly one control per config key", () => {
    const controlKeys = definition.controls.map((control) => control.key);
    expect(new Set(controlKeys).size).toBe(controlKeys.length);
    expect([...controlKeys].sort()).toEqual(
      Object.keys(definition.defaults).sort(),
    );
  });

  it("control types match default value types", () => {
    for (const control of definition.controls) {
      expect(typeof definition.defaults[control.key], control.key).toBe(
        VALUE_TYPE[control.type],
      );
    }
  });

  it("lists hold rows of their declared fields, and the bounds hold", () => {
    for (const control of definition.controls) {
      if (control.type !== "list") continue;
      const value = definition.defaults[control.key] as unknown[];
      expect(Array.isArray(value), control.key).toBe(true);
      expect(value.length, `${control.key} default length`).toBeGreaterThanOrEqual(control.min);
      expect(value.length, `${control.key} default length`).toBeLessThanOrEqual(control.max);
      // Add inserts a row the schema accepts, and the bounds are enforced.
      if (value.length < control.max) {
        expect(accepts({ [control.key]: [...value, control.newItem] }), `${control.key} + new row`).toBe(true);
      }
      const tooMany = Array.from({ length: control.max + 1 }, (_, i) => value[i % value.length] ?? control.newItem);
      expect(accepts({ [control.key]: tooMany }), `${control.key} above max`).toBe(false);
      for (const row of value) {
        if (!control.fields) {
          expect(typeof row, control.key).toBe(typeof control.newItem);
          continue;
        }
        expect(Object.keys(row as object).sort(), control.key).toEqual(control.fields.map((field) => field.key).sort());
      }
    }
  });

  it("icons are single SVG paths (no markup)", () => {
    const isPath = (value: unknown) => typeof value === "string" && /^[MmLlHhVvCcSsQqTtAaZz0-9eE.,\s+-]+$/.test(value);
    for (const control of definition.controls) {
      if (control.type === "icon") expect(isPath(definition.defaults[control.key]), control.key).toBe(true);
      if (control.type !== "list" || !control.fields) continue;
      for (const field of control.fields.filter((item) => item.type === "icon")) {
        for (const row of definition.defaults[control.key] as Record<string, unknown>[]) {
          expect(isPath(row[field.key]), `${control.key}.${field.key}`).toBe(true);
        }
      }
    }
  });

  it("slider and number ranges match the schema bounds", () => {
    for (const control of definition.controls) {
      if (control.type !== "slider" && control.type !== "number") continue;

      expect(accepts({ [control.key]: control.min }), `${control.key} min`).toBe(true);
      expect(accepts({ [control.key]: control.max }), `${control.key} max`).toBe(true);
      expect(
        accepts({ [control.key]: control.min - control.step }),
        `${control.key} below min`,
      ).toBe(false);
      expect(
        accepts({ [control.key]: control.max + control.step }),
        `${control.key} above max`,
      ).toBe(false);
    }
  });

  it("select options match the schema", () => {
    for (const control of definition.controls) {
      if (control.type !== "select") continue;

      for (const option of control.options) {
        expect(accepts({ [control.key]: option.value }), option.value).toBe(true);
      }
      expect(accepts({ [control.key]: "__not-an-option__" })).toBe(false);
    }
  });

  it("visibleWhen points at another control with a valid value", () => {
    for (const control of definition.controls) {
      if (!control.visibleWhen) continue;

      const { key, equals } = control.visibleWhen;
      expect(key).not.toBe(control.key);
      expect(Object.keys(definition.defaults)).toContain(key);
      expect(accepts({ [key]: equals })).toBe(true);
    }
  });

  it("contrast pairs reference color controls", () => {
    const colorKeys = definition.controls
      .filter((control) => control.type === "color")
      .map((control) => control.key);

    for (const pair of definition.contrastPairs ?? []) {
      expect(colorKeys, pair.label).toContain(pair.foreground);
      expect(colorKeys, pair.label).toContain(pair.background);
    }
  });

  it("defaults and every preset meet WCAG AA contrast", () => {
    const failures: string[] = [];
    const configs = [
      ["defaults", definition.defaults],
      ...definition.presets.map((preset) => [
        `preset "${preset.id}"`,
        { ...definition.defaults, ...preset.values },
      ]),
    ] as const;

    for (const [name, config] of configs) {
      for (const pair of definition.contrastPairs ?? []) {
        if (pair.when && config[pair.when.key] !== pair.when.equals) continue;

        const kind = pair.kind ?? "text";
        const { ratio, aa } = checkContrast(
          String(config[pair.foreground]),
          String(config[pair.background]),
          kind !== "text",
        );
        if (!aa) failures.push(`${name}: ${pair.label} is ${formatRatio(ratio)}`);
      }
    }

    expect(failures).toEqual([]);
  });

  it("rejects unknown keys and malformed colors", () => {
    expect(accepts({ __unknown__: 1 })).toBe(false);

    const color = definition.controls.find((control) => control.type === "color");
    if (color) {
      expect(accepts({ [color.key]: "red; background: url(x)" })).toBe(false);
    }
  });

  it("accepts a fully customized config", () => {
    expect(
      definition.schema.safeParse(customizedConfig(definition)).success,
    ).toBe(true);
  });
});
