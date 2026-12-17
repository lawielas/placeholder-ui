/**
 * Remembers the last component someone customized in the studio, so "Open
 * studio" can take them back to it. Stored in this browser only
 * (localStorage); nothing leaves the device. Every read is validated, and
 * storage that's blocked or full is ignored.
 */

export type LastStudio = { slug: string; search: string };

const KEY = "pui:last-studio";
const CHANGE = "pui:last-studio-change";
const SLUG = /^[a-z][a-z0-9]*(?:-[a-z0-9]+)*$/;

/** Accept only a slug and a plain query string, never a full URL. */
function parse(raw: string | null): LastStudio | null {
  if (!raw) return null;
  try {
    const value: unknown = JSON.parse(raw);
    if (typeof value !== "object" || value === null) return null;
    const { slug, search } = value as Record<string, unknown>;
    if (typeof slug !== "string" || !SLUG.test(slug) || slug.length > 60) return null;
    if (typeof search !== "string" || search.length > 4000) return null;
    if (search !== "" && (!search.startsWith("?") || /[#\s]/.test(search))) return null;
    return { slug, search };
  } catch {
    return null;
  }
}

function readRaw() {
  try {
    return window.localStorage.getItem(KEY);
  } catch {
    return null;
  }
}

export function saveLastStudio(slug: string, search: string) {
  const query = search && !search.startsWith("?") ? `?${search}` : search;
  const raw = JSON.stringify({ slug, search: query });
  if (!parse(raw) || readRaw() === raw) return;
  try {
    window.localStorage.setItem(KEY, raw);
    window.dispatchEvent(new Event(CHANGE));
  } catch {
    // Private mode or full storage: the button just opens the gallery.
  }
}

// useSyncExternalStore needs a stable snapshot: re-parse only when the raw value changes.
let cachedRaw: string | null = null;
let cachedValue: LastStudio | null = null;

export function readLastStudio(): LastStudio | null {
  const raw = readRaw();
  if (raw !== cachedRaw) {
    cachedRaw = raw;
    cachedValue = parse(raw);
  }
  return cachedValue;
}

/** Updates on saves in this tab and in other tabs. */
export function subscribeToLastStudio(onChange: () => void) {
  const onStorage = (event: StorageEvent) => {
    if (event.key === KEY || event.key === null) onChange();
  };
  window.addEventListener(CHANGE, onChange);
  window.addEventListener("storage", onStorage);
  return () => {
    window.removeEventListener(CHANGE, onChange);
    window.removeEventListener("storage", onStorage);
  };
}
