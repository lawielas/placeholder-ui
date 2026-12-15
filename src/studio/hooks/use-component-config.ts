"use client";

import { useState } from "react";

import type {
  ComponentConfig,
  ComponentDefinition,
} from "@/registry/types";

import { validationMessage } from "./validation-message";

export function useComponentConfig<
  T extends ComponentConfig
>(definition: ComponentDefinition<T>) {
  const [config, setConfig] = useState<T>(() => ({
    ...definition.defaults,
  }));

  function updateConfig<K extends keyof T>(
    key: K,
    value: T[K]
  ) {
    setConfig((previous) => {
      const result = definition.schema.safeParse({
        ...previous,
        [key]: value,
      });

      return result.success ? result.data : previous;
    });
  }

  /**
   * Check a candidate value against the schema without applying it.
   * Returns a readable error, or null when the value is valid.
   */
  function validateValue<K extends keyof T>(
    key: K,
    value: unknown,
    unit?: string
  ): string | null {
    const result = definition.schema.safeParse({
      ...config,
      [key]: value,
    });
    if (result.success) return null;

    const issue =
      result.error.issues.find((item) => item.path[0] === key) ??
      result.error.issues[0];
    return issue ? validationMessage(issue, unit) : "This value isn't valid.";
  }

  function applyPreset(values: Partial<T>) {
    setConfig((previous) => {
      const result = definition.schema.safeParse({
        ...previous,
        ...values,
      });

      return result.success ? result.data : previous;
    });
  }

  function resetProperty<K extends keyof T>(key: K) {
    updateConfig(key, definition.defaults[key]);
  }

  function resetConfig() {
    setConfig({ ...definition.defaults });
  }

  const isModified = Object.keys(definition.defaults).some(
    (key) => config[key] !== definition.defaults[key]
  );

  return {
    config,
    updateConfig,
    validateValue,
    applyPreset,
    resetProperty,
    resetConfig,
    isModified,
  };
}