import { sameValue } from "@/lib/config-value";
import type { ComponentConfig, ComponentDefinition } from "@/registry/types";

/**
 * Shareable studio URLs: only values that differ from the defaults are
 * written, as readable query parameters (?label=Dark+mode&size=32).
 * Values are data only. Each one is type-coerced from the default's type
 * and validated against the component schema before use.
 */

export function encodeConfig(
  defaults: ComponentConfig,
  config: ComponentConfig,
): string {
  const params = new URLSearchParams();

  for (const [key, value] of Object.entries(config)) {
    if (!Object.hasOwn(defaults, key) || sameValue(value, defaults[key])) continue;
    // Uploaded images are too big for a link; they stay in the studio and code.
    if (typeof value === "string" && value.startsWith("data:")) continue;
    // Lists travel as JSON; the schema validates them on the way back in.
    params.set(key, Array.isArray(value) ? JSON.stringify(value) : String(value));
  }

  return params.toString();
}

function coerce(raw: string, like: unknown) {
  switch (typeof like) {
    case "number": {
      const value = raw.trim() === "" ? NaN : Number(raw);
      return Number.isFinite(value) ? value : undefined;
    }
    case "boolean":
      return raw === "true" ? true : raw === "false" ? false : undefined;
    case "string":
      return raw;
    case "object": {
      if (!Array.isArray(like) || raw.length > 8000) return undefined;
      try {
        const value: unknown = JSON.parse(raw);
        return Array.isArray(value) ? value : undefined;
      } catch {
        // Links shared before lists existed wrote them comma-separated.
        return like.every((item) => typeof item === "string")
          ? raw.split(",").map((item) => item.trim()).filter(Boolean)
          : undefined;
      }
    }
    default:
      return undefined;
  }
}

/**
 * Read a configuration from a query string. Unknown keys are ignored, and
 * each value is applied only if the result still passes the schema, so one
 * bad parameter never discards the rest.
 */
export function decodeConfig<T extends ComponentConfig>(
  definition: Pick<ComponentDefinition<T>, "defaults" | "schema">,
  search: string,
): { config: T; applied: (keyof T)[]; rejected: string[] } {
  const params = new URLSearchParams(search);
  let config = { ...definition.defaults };
  const applied: (keyof T)[] = [];
  const rejected: string[] = [];

  for (const [key, raw] of params) {
    if (!Object.hasOwn(definition.defaults, key)) continue;

    const value = coerce(raw, definition.defaults[key]);
    const result =
      value === undefined
        ? null
        : definition.schema.safeParse({ ...config, [key]: value });

    if (result?.success) {
      config = result.data;
      applied.push(key as keyof T);
    } else {
      rejected.push(key);
    }
  }

  return { config, applied, rejected };
}
