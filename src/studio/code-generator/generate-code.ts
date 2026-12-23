import type {
  ComponentConfig,
  ComponentSource,
  ConfigValue,
} from "@/registry/types";

export type ExportLanguage = "tsx" | "jsx";

const DEFAULTS_START = "// @pui-defaults-start";
const DEFAULTS_END = "// @pui-defaults-end";

const IDENTIFIER = /^[A-Za-z_$][\w$]*$/;

/**
 * Serialize a config value as a JavaScript literal.
 * Values are data only, never code: strings go through JSON.stringify,
 * which escapes quotes, backslashes and line breaks.
 */
function toLiteral(value: ConfigValue | ConfigValue[keyof ConfigValue], indent = ""): string {
  if (Array.isArray(value)) {
    if (value.length === 0) return "[]";
    const inner = `${indent}  `;
    const items = (value as unknown[]).map((item) => `${inner}${toLiteral(item as ConfigValue, inner)},`);
    const oneLine = `[${(value as unknown[]).map((item) => toLiteral(item as ConfigValue, inner)).join(", ")}]`;
    // Short lists of scalars stay on one line: ["Overview", "Activity"].
    if (value.every((item) => typeof item !== "object") && oneLine.length + indent.length <= 72) return oneLine;
    return `[\n${items.join("\n")}\n${indent}]`;
  }
  if (value !== null && typeof value === "object") {
    const inner = `${indent}  `;
    const fields = Object.entries(value as Record<string, ConfigValue>).map(
      ([key, field]) => `${toPropertyKey(key)}: ${toLiteral(field, inner)}`,
    );
    const oneLine = `{ ${fields.join(", ")} }`;
    if (oneLine.length + indent.length <= 76 && !oneLine.includes("\n")) return oneLine;
    return `{\n${fields.map((field) => `${inner}${field},`).join("\n")}\n${indent}}`;
  }
  switch (typeof value) {
    case "string":
      return JSON.stringify(value);
    case "number":
      if (!Number.isFinite(value)) {
        throw new Error(`Cannot export non-finite number: ${value}`);
      }
      return String(value);
    case "boolean":
      return value ? "true" : "false";
    default:
      throw new Error(`Unsupported config value type: ${typeof value}`);
  }
}

function toPropertyKey(key: string) {
  return IDENTIFIER.test(key) ? key : JSON.stringify(key);
}

/**
 * Replace the marked defaults block in a canonical component source with the
 * given (already validated) config, and remove the markers.
 */
export function generateComponentCode(
  source: string,
  config: ComponentConfig,
  options: { clientComponent?: boolean } = {},
): string {
  const lines = source.split("\n");
  const start = lines.findIndex((line) => line.trim() === DEFAULTS_START);
  const end = lines.findIndex((line) => line.trim() === DEFAULTS_END);

  if (start === -1 || end === -1 || end < start) {
    throw new Error("Component source is missing its defaults markers.");
  }

  const indent = lines[start].match(/^\s*/)?.[0] ?? "";

  // Settings keep the order the component lists them in, whatever order the
  // config was built in, so the same settings always give the same file.
  const listed = lines.slice(start + 1, end).flatMap((line) => line.match(/^(\s*)([\w$]+):/)?.slice(1, 3).join("") ?? []);
  const place = (key: string) => {
    const index = listed.indexOf(indent + key);
    return index === -1 ? listed.length : index;
  };
  const entries = Object.entries(config).sort(([a], [b]) => place(a) - place(b));

  const defaults = entries.map(
    ([key, value]) => `${indent}${toPropertyKey(key)}: ${toLiteral(value, indent)},`,
  );

  let code = [
    ...lines.slice(0, start),
    ...defaults,
    ...lines.slice(end + 1),
  ].join("\n");

  if (options.clientComponent && !/^\s*["']use client["']/.test(code)) {
    code = `"use client";\n\n${code}`;
  }

  return code;
}

/** A minimal example showing how to import and render the exported component. */
export function generateUsageCode(source: ComponentSource): string {
  return `import { ${source.exportName} } from "./${source.fileName}";

export function Example() {
  return <${source.exportName} />;
}
`;
}
