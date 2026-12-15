/**
 * Scaffold a new registry component that already passes every quality gate.
 *
 *   pnpm component:create <slug> --category <category>
 *   pnpm component:create pricing-card --category cards
 *
 * Creates src/registry/components/<slug>/ with component.tsx, registry.ts
 * and component.test.tsx. The registry index picks it up automatically.
 */
import { existsSync, mkdirSync, readFileSync, writeFileSync } from "node:fs";
import path from "node:path";
import { parseArgs } from "node:util";

const ROOT = path.resolve(import.meta.dirname, "..");
const COMPONENTS_DIR = path.join(ROOT, "src/registry/components");
const SLUG_PATTERN = /^[a-z][a-z0-9]*(?:-[a-z0-9]+)*$/;

function fail(message: string): never {
  console.error(`✗ ${message}`);
  console.error("\nUsage: pnpm component:create <slug> --category <category>");
  process.exit(1);
}

// Read category ids from the config without importing app code.
const categoriesSource = readFileSync(path.join(ROOT, "src/config/categories.ts"), "utf8");
const categories = [...categoriesSource.matchAll(/id: "([a-z-]+)"/g)].map((match) => match[1]);

const { positionals, values } = parseArgs({
  allowPositionals: true,
  options: { category: { type: "string", short: "c" } },
});

const slug = positionals[0];
const category = values.category;

if (!slug) fail("Missing component slug, e.g. pricing-card.");
if (!SLUG_PATTERN.test(slug)) fail(`"${slug}" must be kebab-case, e.g. pricing-card.`);
if (!category) fail(`Missing --category. One of: ${categories.join(", ")}.`);
if (!categories.includes(category)) {
  fail(`Unknown category "${category}". One of: ${categories.join(", ")}.`);
}

const dir = path.join(COMPONENTS_DIR, slug);
if (existsSync(dir)) fail(`src/registry/components/${slug} already exists.`);

const words = slug.split("-");
const pascal = words.map((word) => word[0].toUpperCase() + word.slice(1)).join("");
const camel = pascal[0].toLowerCase() + pascal.slice(1);
const title = words.map((word) => word[0].toUpperCase() + word.slice(1)).join(" ");

const component = `import type { ComponentPropsWithoutRef } from "react";

export type ${pascal}Config = {
  label: string;
  backgroundColor: string;
  textColor: string;
  borderRadius: number;
  padding: number;
};

export const ${camel}Defaults: ${pascal}Config = {
  // @pui-defaults-start
  label: "${title}",
  backgroundColor: "#6D28D9",
  textColor: "#FFFFFF",
  borderRadius: 12,
  padding: 16,
  // @pui-defaults-end
};

type ${pascal}Props = Partial<${pascal}Config> & ComponentPropsWithoutRef<"div">;

/**
 * TODO: describe what ${title} does.
 *
 * Rules for registry components:
 * - Import only from "react" (no @/ aliases, no extra packages).
 * - Use static Tailwind classes; pass dynamic values through style or CSS
 *   variables, never \`bg-[\${color}]\`.
 * - Using hooks or event handlers? Make it a client component: add the
 *   client directive at the top of this file and set clientComponent: true
 *   in registry.ts.
 */
export function ${pascal}({
  label = ${camel}Defaults.label,
  backgroundColor = ${camel}Defaults.backgroundColor,
  textColor = ${camel}Defaults.textColor,
  borderRadius = ${camel}Defaults.borderRadius,
  padding = ${camel}Defaults.padding,
  className = "",
  children,
  style,
  ...props
}: ${pascal}Props) {
  return (
    <div
      {...props}
      className={\`inline-flex items-center font-medium \${className}\`}
      style={{ backgroundColor, color: textColor, borderRadius, padding, ...style }}
    >
      {children ?? label}
    </div>
  );
}
`;

const registry = `import { z } from "zod";

import type { ComponentDefinition } from "../../types";

import { ${pascal}, ${camel}Defaults, type ${pascal}Config } from "./component";

const hexColor = z.string().regex(/^#[0-9a-fA-F]{6}$/);

export const ${camel}: ComponentDefinition<${pascal}Config> = {
  id: "${slug}",
  name: "${title}",
  description: "TODO: one sentence about ${title}.",
  category: "${category}",
  tags: ["${words[words.length - 1]}"],
  version: "1.0.0",

  dependencies: [],
  styling: "tailwind",
  clientComponent: false,

  component: ${pascal},
  defaults: ${camel}Defaults,

  // Keep min/max in sync with the controls below (the registry tests check).
  schema: z
    .object({
      label: z.string().min(1).max(60),
      backgroundColor: hexColor,
      textColor: hexColor,
      borderRadius: z.number().int().min(0).max(32),
      padding: z.number().int().min(4).max(48),
    })
    .strict(),

  controls: [
    { key: "label", label: "Label", type: "text", group: "Content" },
    { key: "backgroundColor", label: "Background", type: "color", group: "Appearance" },
    { key: "textColor", label: "Text Color", type: "color", group: "Appearance" },
    { key: "borderRadius", label: "Border Radius", type: "slider", group: "Shape", min: 0, max: 32, step: 1, unit: "px" },
    { key: "padding", label: "Padding", type: "slider", group: "Layout & Spacing", min: 4, max: 48, step: 1, unit: "px" },
  ],

  // Text/background pairs must pass WCAG AA for the defaults and presets.
  contrastPairs: [
    { label: "Text", foreground: "textColor", background: "backgroundColor" },
  ],

  presets: [
    { id: "violet", name: "Violet", values: { backgroundColor: "#6D28D9", textColor: "#FFFFFF" } },
    { id: "ink", name: "Ink", values: { backgroundColor: "#0C0A09", textColor: "#FFFFFF" } },
  ],
};
`;

const test = `import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";

import { ${pascal} } from "./component";

// Registry, export and contrast checks run automatically for every
// component. Use this file for behavior: roles, keyboard, states.
describe("${pascal}", () => {
  it("renders its label", () => {
    render(<${pascal} label="Hello" />);
    expect(screen.getByText("Hello")).toBeInTheDocument();
  });

  it("lets children replace the label", () => {
    render(<${pascal} label="Ignored">Custom</${pascal}>);
    expect(screen.getByText("Custom")).toBeInTheDocument();
    expect(screen.queryByText("Ignored")).not.toBeInTheDocument();
  });
});
`;

mkdirSync(dir, { recursive: true });
writeFileSync(path.join(dir, "component.tsx"), component);
writeFileSync(path.join(dir, "registry.ts"), registry);
writeFileSync(path.join(dir, "component.test.tsx"), test);

console.log(`✓ Created src/registry/components/${slug}/
    component.tsx       the component (the single source for preview and export)
    registry.ts         metadata, schema, controls, presets, contrast pairs
    component.test.tsx  behavior tests

Next:
  1. pnpm dev and open http://localhost:3000/components/${slug}
  2. Build the component, then fill in the TODOs in registry.ts
  3. pnpm test && pnpm test:exports before opening a pull request`);
