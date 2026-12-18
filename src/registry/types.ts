import type { ComponentType } from "react";

export type ConfigValue = string | number | boolean;

export type ComponentConfig = Record<string, ConfigValue>;

type KeysMatching<T, V> = {
  [K in keyof T]-?: T[K] extends V ? K : never;
}[keyof T] & string;

type BaseControl<T extends ComponentConfig, K extends string> = {
  key: K;
  label: string;
  group: string;
  description?: string;
  /** Show this control only while another config value equals `equals`. */
  visibleWhen?: {
    [P in keyof T & string]: { key: P; equals: T[P] };
  }[keyof T & string];
};

export type ComponentControl<T extends ComponentConfig> =
  | (BaseControl<T, KeysMatching<T, string>> & {
      type: "text";
      /** Render a textarea instead of a single-line input. */
      multiline?: boolean;
    })
  | (BaseControl<T, KeysMatching<T, string>> & {
      type: "color";
    })
  | (BaseControl<T, KeysMatching<T, number>> & {
      type: "slider" | "number";
      min: number;
      max: number;
      step: number;
      unit?: string;
    })
  | (BaseControl<T, KeysMatching<T, boolean>> & {
      type: "boolean";
    })
  | (BaseControl<T, KeysMatching<T, string>> & {
      type: "select";
      options: {
        label: string;
        value: string;
      }[];
    });

/**
 * A foreground/background color pair the studio checks for WCAG contrast.
 * - "text": normal text (AA 4.5:1, AAA 7:1)
 * - "large-text": 24px+, or 18.66px+ bold (AA 3:1, AAA 4.5:1)
 * - "graphic": UI parts and state indicators (WCAG 1.4.11, 3:1)
 */
export interface ContrastPair<T extends ComponentConfig> {
  label: string;
  foreground: KeysMatching<T, string>;
  background: KeysMatching<T, string>;
  kind?: "text" | "large-text" | "graphic";
  /** Only check while another config value equals `equals`. */
  when?: {
    [P in keyof T & string]: { key: P; equals: T[P] };
  }[keyof T & string];
}

/**
 * A brand kit token. Primary/On primary: the main action or accent and the
 * text on it. Surface/Text/Muted/Border: neutral, page-like surfaces.
 * Radius: corner radius in px.
 */
export type BrandToken = "primary" | "onPrimary" | "surface" | "text" | "muted" | "border" | "radius";

export interface ComponentPreset<T extends ComponentConfig> {
  id: string;
  name: string;
  values: Partial<T>;
  /**
   * Presets in different groups are independent: a "Theme" preset (colors)
   * and a "Data" preset (content) can both apply at once. The studio shows
   * one labelled row per group. Defaults to "Presets".
   */
  group?: string;
}

export interface ComponentDefinition<
  T extends ComponentConfig
> {
  id: string;
  name: string;
  description: string;
  category: string;
  tags: string[];
  version: string;

  dependencies: string[];
  styling: "tailwind" | "css" | "none";
  clientComponent: boolean;

  component: ComponentType<T>;

  defaults: T;
  controls: ComponentControl<T>[];
  presets: ComponentPreset<T>[];
  contrastPairs?: ContrastPair<T>[];
  /**
   * Which settings follow the studio's brand kit. Colors (hex strings) map
   * to color tokens; "radius" maps a number setting (px). Settings that
   * carry meaning (status, data series, decoration) are left out.
   */
  brand?: Partial<Record<keyof T & string, BrandToken>>;
  /**
   * "block" for full sections (heroes, dashboards): the preview gives them
   * the full width with no padding, and the gallery shows a scaled-down
   * thumbnail of the whole section.
   */
  layout?: "block";

  schema: {
    safeParse(
      value: unknown
    ):
      | { success: true; data: T }
      | { success: false; error: { issues: ValidationIssue[] } };
  };
}

/** The subset of a Zod issue the studio uses to explain invalid input. */
export interface ValidationIssue {
  code: string;
  path: PropertyKey[];
  message: string;
  minimum?: unknown;
  maximum?: unknown;
  origin?: string;
  expected?: string;
}

// Registry entries have different config shapes; the studio narrows them at use.
// eslint-disable-next-line @typescript-eslint/no-explicit-any
export type AnyComponentDefinition = ComponentDefinition<any>;

/** Exportable source for a component, produced by scripts/build-registry.mts. */
export interface ComponentSource {
  /** File name without extension, e.g. "gradient-button". */
  fileName: string;
  /** Name of the exported React component, e.g. "GradientButton". */
  exportName: string;
  tsx: string;
  jsx: string;
}
