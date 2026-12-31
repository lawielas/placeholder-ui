"use client";

import { useEffect, useState } from "react";

import { sameValue } from "@/lib/config-value";
import { saveLastStudio } from "@/lib/last-studio";
import { decodeConfig, encodeConfig } from "@/lib/url-state";
import type {
  ComponentConfig,
  ComponentDefinition,
} from "@/registry/types";

import { validationMessage } from "./validation-message";

/** Query parameters the studio owns (not component settings). */
export const STUDIO_PARAMS = ["typeface", "kit"] as const;

interface Options {
  /** Read the initial config from the URL and keep the URL in sync. */
  syncUrl?: boolean;
}

export function useComponentConfig<
  T extends ComponentConfig
>(definition: ComponentDefinition<T>, { syncUrl = false }: Options = {}) {
  const [config, setConfig] = useState<T>(() => ({
    ...definition.defaults,
  }));
  // The page is prerendered with defaults, and the URL is adopted once after
  // it renders. Reading it in an effect matters for in-app navigation: Next
  // renders the new page before it updates the address bar, so a value read
  // during render could still belong to the previous page.
  const [urlLoaded, setUrlLoaded] = useState(!syncUrl);
  const [ignoredParams, setIgnoredParams] = useState<string[]>([]);

  useEffect(() => {
    if (urlLoaded) return;
    const { pathname, search } = window.location;
    // Only adopt settings from this component's own URL.
    const ownUrl = pathname.split("/").filter(Boolean).pop() === definition.id;
    const { config: fromUrl, applied, rejected } = decodeConfig(definition, ownUrl ? search : "");
    /* eslint-disable react-hooks/set-state-in-effect -- adopting the URL (an external store) once */
    if (applied.length > 0) setConfig(fromUrl);
    setIgnoredParams(rejected);
    setUrlLoaded(true);
    /* eslint-enable react-hooks/set-state-in-effect */
  }, [definition, urlLoaded]);

  useEffect(() => {
    if (!syncUrl || !urlLoaded) return;
    const params = new URLSearchParams(encodeConfig(definition.defaults, config));
    // Studio-wide settings (not part of the component) survive the rewrite.
    const current = new URLSearchParams(window.location.search);
    for (const key of STUDIO_PARAMS) {
      const value = current.get(key);
      if (value !== null) params.set(key, value);
    }
    const search = params.toString();
    const { pathname, hash } = window.location;
    const url = `${pathname}${search ? `?${search}` : ""}${hash}`;

    if (url !== `${pathname}${window.location.search}${hash}`) {
      // null, not history.state: Next.js adds its own state for back/forward. Given its
      // state, it skips the call and later writes the old address back over this one.
      window.history.replaceState(null, "", url);
    }
    // Remember this studio so "Open studio" can bring people back to it.
    saveLastStudio(definition.id, search);
  }, [config, definition, syncUrl, urlLoaded]);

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

  /** Every problem in a list value, with where it is (row, field). */
  function listIssues<K extends keyof T>(key: K, value: unknown) {
    const result = definition.schema.safeParse({ ...config, [key]: value });
    if (result.success) return [];
    return result.error.issues
      .filter((item) => item.path[0] === key)
      .map((item) => ({
        row: typeof item.path[1] === "number" ? item.path[1] : null,
        field: typeof item.path[2] === "string" ? item.path[2] : null,
        message: validationMessage(item),
      }));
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
    (key) => !sameValue(config[key], definition.defaults[key])
  );

  return {
    config,
    updateConfig,
    validateValue,
    listIssues,
    applyPreset,
    resetProperty,
    resetConfig,
    isModified,
    ignoredParams,
  };
}