"use client";

import { useEffect, useSyncExternalStore } from "react";

import { THEME_KEY } from "@/config/theme";

const DARK = "(prefers-color-scheme: dark)";
const systemTheme = () => (window.matchMedia?.(DARK).matches ? "dark" : "light");
const currentTheme = () => (document.documentElement.dataset.theme === "dark" ? "dark" : "light");

function subscribe(notify: () => void) {
  const observer = new MutationObserver(notify);
  observer.observe(document.documentElement, { attributes: true, attributeFilter: ["data-theme"] });
  return () => observer.disconnect();
}

function storedTheme() {
  try {
    return localStorage.getItem(THEME_KEY);
  } catch {
    return null;
  }
}

/**
 * Light or dark for the site. Choosing what the system already uses clears
 * the choice, so the site goes back to following the system.
 */
export function ThemeSwitch() {
  const dark = useSyncExternalStore(subscribe, currentTheme, () => "light") === "dark";

  // Follow the system, and a choice made in another tab.
  useEffect(() => {
    const media = window.matchMedia?.(DARK);
    const sync = () => {
      const stored = storedTheme();
      document.documentElement.dataset.theme = stored === "light" || stored === "dark" ? stored : systemTheme();
    };
    const onStorage = (event: StorageEvent) => {
      if (event.key === THEME_KEY || event.key === null) sync();
    };
    sync(); // It may have changed while the page was loading.
    media?.addEventListener("change", sync);
    window.addEventListener("storage", onStorage);
    return () => {
      media?.removeEventListener("change", sync);
      window.removeEventListener("storage", onStorage);
    };
  }, []);

  function toggle() {
    const next = dark ? "light" : "dark";
    document.documentElement.dataset.theme = next;
    try {
      if (next === systemTheme()) localStorage.removeItem(THEME_KEY);
      else localStorage.setItem(THEME_KEY, next);
    } catch {
      // Storage can be blocked; the theme still changes for this visit.
    }
  }

  return (
    <button
      type="button"
      aria-pressed={dark}
      aria-label="Dark theme"
      onClick={toggle}
      className="grid size-9 shrink-0 place-items-center rounded-lg text-ink-soft transition-colors hover:bg-line/60 hover:text-ink"
    >
      {/* CSS picks the icon, so it's right on first paint, before React loads. */}
      <svg
        viewBox="0 0 24 24"
        aria-hidden="true"
        className="size-[18px]"
        fill="none"
        stroke="currentColor"
        strokeWidth="2"
        strokeLinecap="round"
        strokeLinejoin="round"
      >
        <path className="site-dark:hidden" d="M20.985 12.486a9 9 0 1 1-9.473-9.472c.405-.022.617.46.402.803a6 6 0 0 0 8.268 8.268c.344-.215.825-.004.803.401" />
        <path
          className="hidden site-dark:block"
          d="M12 8a4 4 0 1 0 0 8 4 4 0 0 0 0-8M12 2v2M12 20v2M4.93 4.93l1.41 1.41M17.66 17.66l1.41 1.41M2 12h2M20 12h2M6.34 17.66l-1.41 1.41M19.07 4.93l-1.41 1.41"
        />
      </svg>
    </button>
  );
}
