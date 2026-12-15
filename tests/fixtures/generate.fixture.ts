/**
 * Writes every registry component, exported through the real export engine
 * with a fully customized config, into the clean fixture apps:
 *   vite-app  → JSX exports
 *   next-app  → TSX exports
 * Run with `pnpm test:exports`, which then builds both apps.
 */
import { mkdirSync, rmSync, writeFileSync } from "node:fs";
import path from "node:path";

import { expect, it } from "vitest";

import { registry } from "@/registry/index.generated";
import { componentSources } from "@/registry/sources.generated";
import { generateComponentCode } from "@/studio/code-generator/generate-code";

import { customizedConfig } from "../helpers";

const root = import.meta.dirname;
const entries = Object.entries(registry);

function reset(dir: string) {
  rmSync(dir, { recursive: true, force: true });
  mkdirSync(dir, { recursive: true });
}

it("writes customized exports into the fixture apps", () => {
  const viteComponents = path.join(root, "vite-app/src/components");
  const nextComponents = path.join(root, "next-app/components");
  reset(viteComponents);
  reset(nextComponents);

  const imports: string[] = [];
  const sections: string[] = [];

  for (const [slug, definition] of entries) {
    const source = componentSources[slug];
    const config = customizedConfig(definition);
    const options = { clientComponent: definition.clientComponent };

    writeFileSync(
      path.join(viteComponents, `${slug}.jsx`),
      generateComponentCode(source.jsx, config, options),
    );
    writeFileSync(
      path.join(nextComponents, `${slug}.tsx`),
      generateComponentCode(source.tsx, config, options),
    );

    imports.push(`import { ${source.exportName} } from "./components/${slug}";`);
    sections.push(
      `      <section data-component="${slug}">\n        <h2>${definition.name}</h2>\n        <${source.exportName} />\n      </section>`,
    );
  }

  const body = `export default function App() {
  return (
    <main>
${sections.join("\n")}
    </main>
  );
}
`;

  writeFileSync(
    path.join(root, "vite-app/src/App.jsx"),
    `${imports.map((line) => line.replace(/";$/, '.jsx";')).join("\n")}\n\n${body}`,
  );
  writeFileSync(
    path.join(root, "next-app/app/page.tsx"),
    `${imports.map((line) => line.replace('"./components/', '"../components/')).join("\n")}\n\n${body.replace("function App", "function Page")}`,
  );

  expect(entries.length).toBeGreaterThan(0);
});
