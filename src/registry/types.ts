import type { ComponentType } from "react";

export type ConfigValue = string | number | boolean;

export type ComponentConfig = Record<string, ConfigValue>;

type KeysMatching<T, V> = {
  [K in keyof T]-?: T[K] extends V ? K : never;
}[keyof T] & string;

type BaseControl<K extends string> = {
  key: K;
  label: string;
  group: string;
  description?: string;
};

export type ComponentControl<T extends ComponentConfig> =
  | (BaseControl<KeysMatching<T, string>> & {
      type: "text" | "color";
    })
  | (BaseControl<KeysMatching<T, number>> & {
      type: "slider" | "number";
      min: number;
      max: number;
      step: number;
      unit?: string;
    })
  | (BaseControl<KeysMatching<T, boolean>> & {
      type: "boolean";
    })
  | (BaseControl<KeysMatching<T, string>> & {
      type: "select";
      options: {
        label: string;
        value: string;
      }[];
    });

export interface ComponentPreset<T extends ComponentConfig> {
  id: string;
  name: string;
  values: Partial<T>;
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

  schema: {
    safeParse(
      value: unknown
    ):
      | { success: true; data: T }
      | { success: false };
  };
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
