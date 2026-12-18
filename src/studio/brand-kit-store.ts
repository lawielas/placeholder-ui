"use client";

import { useSyncExternalStore } from "react";

import { DEFAULT_KIT, readStoredKit, storeKit, type BrandMode, type StoredKit } from "./brand-kit";

/**
 * One brand kit for the whole site: the studio and the components gallery
 * read and change the same state, saved in this browser (localStorage) and
 * synced across tabs. Before the browser has loaded (server render and
 * hydration) it reads as "off", so the HTML matches.
 */

const CHANGE = "pui:brand-kit-change";
const OFF: StoredKit = { kit: DEFAULT_KIT, enabled: false };

let cached: StoredKit = OFF;
let cachedRaw: string | null = null;

function snapshot(): StoredKit {
  let raw: string | null = null;
  try {
    raw = window.localStorage.getItem("pui:brand-kit");
  } catch {
    // Storage blocked: fall back to what this tab set (memory).
    return cached;
  }
  if (raw !== cachedRaw) {
    cachedRaw = raw;
    cached = readStoredKit() ?? OFF;
  }
  return cached;
}

function subscribe(onChange: () => void) {
  const onStorage = (event: StorageEvent) => {
    if (event.key === "pui:brand-kit" || event.key === null) onChange();
  };
  window.addEventListener(CHANGE, onChange);
  window.addEventListener("storage", onStorage);
  return () => {
    window.removeEventListener(CHANGE, onChange);
    window.removeEventListener("storage", onStorage);
  };
}

export function setBrandKit(next: StoredKit) {
  cached = next;
  storeKit(next);
  window.dispatchEvent(new Event(CHANGE));
}

export function useBrandKit(): StoredKit {
  return useSyncExternalStore(subscribe, snapshot, () => OFF);
}

// The gallery's Light/Dark preview: for this visit only, shared by every card.
let previewMode: BrandMode = "light";
const MODE_CHANGE = "pui:preview-mode-change";

export function setPreviewMode(mode: BrandMode) {
  previewMode = mode;
  window.dispatchEvent(new Event(MODE_CHANGE));
}

export function usePreviewMode(): BrandMode {
  return useSyncExternalStore(
    (onChange) => {
      window.addEventListener(MODE_CHANGE, onChange);
      return () => window.removeEventListener(MODE_CHANGE, onChange);
    },
    () => previewMode,
    () => "light",
  );
}
