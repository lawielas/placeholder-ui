"use client";

import { useState } from "react";

import type {
  ComponentConfig,
  ComponentDefinition,
} from "@/registry/types";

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
    applyPreset,
    resetProperty,
    resetConfig,
    isModified,
  };
}