// @vitest-environment node
/**
 * The most important gate in the project: the code users copy must compile
 * on its own and render exactly like the studio preview.
 */
import { mkdtempSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import path from "node:path";

import * as React from "react";
import * as jsxRuntime from "react/jsx-runtime";
import { renderToStaticMarkup } from "react-dom/server";
import ts from "typescript";
import { afterAll, describe, expect, it } from "vitest";

import { registry } from "@/registry/index.generated";
import { componentSources } from "@/registry/sources.generated";
import type { ComponentConfig } from "@/registry/types";
import {
  generateComponentCode,
  generateUsageCode,
  type ExportLanguage,
} from "@/studio/code-generator/generate-code";

import { customizedConfig } from "./helpers";

const ROOT = path.resolve(import.meta.dirname, "..");
const REACT_TYPES = path.join(ROOT, "node_modules/@types/react");
const LANGUAGES: ExportLanguage[] = ["tsx", "jsx"];

const workDir = mkdtempSync(path.join(tmpdir(), "pui-export-"));
afterAll(() => rmSync(workDir, { recursive: true, force: true }));

/** Run exported source as a CommonJS module with only React available. */
function loadExport(code: string, exportName: string) {
  const { outputText } = ts.transpileModule(code, {
    fileName: "component.tsx",
    compilerOptions: {
      jsx: ts.JsxEmit.ReactJSX,
      module: ts.ModuleKind.CommonJS,
      target: ts.ScriptTarget.ES2022,
    },
  });

  const modules: Record<string, unknown> = {
    react: React,
    "react/jsx-runtime": jsxRuntime,
  };
  const require = (id: string) => {
    if (!(id in modules)) throw new Error(`Unexpected import "${id}"`);
    return modules[id];
  };

  const cjsModule = { exports: {} as Record<string, unknown> };
  new Function("require", "module", "exports", outputText)(
    require,
    cjsModule,
    cjsModule.exports,
  );

  return cjsModule.exports[exportName] as React.ComponentType;
}

function typecheck(files: Record<string, string>) {
  const dir = mkdtempSync(path.join(workDir, "app-"));
  const fileNames = Object.entries(files).map(([name, content]) => {
    const file = path.join(dir, name);
    writeFileSync(file, content);
    return file;
  });

  const program = ts.createProgram(fileNames, {
    strict: true,
    noEmit: true,
    jsx: ts.JsxEmit.ReactJSX,
    allowJs: true,
    checkJs: false,
    module: ts.ModuleKind.ESNext,
    moduleResolution: ts.ModuleResolutionKind.Bundler,
    target: ts.ScriptTarget.ES2022,
    skipLibCheck: true,
    types: [],
    paths: {
      react: [REACT_TYPES],
      "react/*": [`${REACT_TYPES}/*`],
    },
  });

  return ts
    .getPreEmitDiagnostics(program)
    .map((diagnostic) =>
      ts.flattenDiagnosticMessageText(diagnostic.messageText, "\n"),
    );
}

describe("test harness", () => {
  it("typecheck reports real errors", () => {
    expect(typecheck({ "bad.tsx": 'const n: number = "nope";\nexport {};\n' }))
      .not.toEqual([]);
  });

  it("typecheck rejects imports that are not installed", () => {
    expect(
      typecheck({ "bad.tsx": 'import { x } from "some-missing-package";\nexport { x };\n' }),
    ).not.toEqual([]);
  });

  it("render comparison detects a different configuration", () => {
    const [slug, definition] = Object.entries(registry)[0];
    const source = componentSources[slug];
    const Exported = loadExport(
      generateComponentCode(source.tsx, definition.defaults),
      source.exportName,
    );

    expect(renderToStaticMarkup(React.createElement(Exported))).not.toBe(
      renderToStaticMarkup(
        React.createElement(definition.component, customizedConfig(definition)),
      ),
    );
  });
});

describe.each(Object.entries(registry))("%s export", (slug, definition) => {
  const source = componentSources[slug];

  const configs: [string, ComponentConfig][] = [
    ["defaults", definition.defaults],
    ["customized", customizedConfig(definition)],
    ...definition.presets.map(
      (preset): [string, ComponentConfig] => [
        `preset ${preset.id}`,
        { ...definition.defaults, ...preset.values },
      ],
    ),
  ];

  it.each(LANGUAGES)("%s compiles standalone with a customized config", (language) => {
    const code = generateComponentCode(
      source[language],
      customizedConfig(definition),
      { clientComponent: definition.clientComponent },
    );

    const errors = typecheck({
      [`${source.fileName}.${language}`]: code,
      [`example.${language}`]: generateUsageCode(source),
    });

    expect(errors).toEqual([]);
  }, 30_000);

  it.each(LANGUAGES)("%s output is clean", (language) => {
    const code = generateComponentCode(source[language], definition.defaults, {
      clientComponent: definition.clientComponent,
    });

    expect(code).not.toContain("@pui-defaults");
    expect(code).not.toMatch(/from ["']@\//);
    expect(code.match(/"use client"/g)?.length ?? 0).toBe(
      definition.clientComponent ? 1 : 0,
    );
  });

  describe.each(LANGUAGES)("%s renders like the preview", (language) => {
    it.each(configs)("%s", (_name, config) => {
      const Exported = loadExport(
        generateComponentCode(source[language], config),
        source.exportName,
      );

      const preview = renderToStaticMarkup(
        React.createElement(definition.component, config),
      );
      const exported = renderToStaticMarkup(React.createElement(Exported));

      expect(exported).toBe(preview);
    });
  });
});
