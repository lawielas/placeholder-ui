"use client";

import { useEffect, useState, useSyncExternalStore } from "react";

import { saveLastStudio } from "@/lib/last-studio";
import { decodeConfig, encodeConfig } from "@/lib/url-state";
import type {
  ComponentConfig,
  ComponentDefinition,
} from "@/registry/types";

import { validationMessage } from "./validation-message";

// The URL is an external store. On the server and during hydration there is
// no URL to read (null); after hydration React re-renders with the real one.
function subscribeToHistory(onChange: () => void) {
  window.addEventListener("popstate", onChange);
  return () => window.removeEventListener("popstate", onChange);
}
const readSearch = () => window.location.search;
const noSearch = () => null;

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
  // The page is prerendered with defaults; the URL is adopted once, as soon
  // as it is readable ("adjust state during render", no extra effect pass).
  const search = useSyncExternalStore(subscribeToHistory, readSearch, noSearch);
  const [urlLoaded, setUrlLoaded] = useState(!syncUrl);
  const [ignoredParams, setIgnoredParams] = useState<string[]>([]);

  if (!urlLoaded && search !== null) {
    const { config: fromUrl, applied, rejected } = decodeConfig(definition, search);
    if (applied.length > 0) setConfig(fromUrl);
    setIgnoredParams(rejected);
    setUrlLoaded(true);
  }

  useEffect(() => {
    if (!syncUrl || !urlLoaded) return;
    const search = encodeConfig(definition.defaults, config);
    const { pathname, hash } = window.location;
    const url = `${pathname}${search ? `?${search}` : ""}${hash}`;

    if (url !== `${pathname}${window.location.search}${hash}`) {
      // Keep Next.js' history state so back/forward keep working.
      window.history.replaceState(window.history.state, "", url);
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
    ignoredParams,
  };
}