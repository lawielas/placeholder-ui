"use client";

import { useSyncExternalStore } from "react";

import { readLastStudio, subscribeToLastStudio } from "@/lib/last-studio";

/**
 * "Continue where you left off": the last component customized, with its
 * settings. Shows nothing on a first visit or if that component is gone.
 */
export function ContinueCard({ names }: { names: Record<string, string> }) {
  const last = useSyncExternalStore(subscribeToLastStudio, readLastStudio, () => null);
  if (!last || !Object.hasOwn(names, last.slug)) return null;

  return (
    // A full page load, like opening a shared studio link.
    <a
      href={`/components/${last.slug}${last.search}`}
      className="group flex items-center justify-between gap-4 rounded-2xl border border-line bg-surface p-5 shadow-xs transition-shadow hover:shadow-md focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent"
    >
      <span>
        <span className="block text-sm text-muted">Continue where you left off</span>
        <span className="mt-0.5 block font-display text-lg font-semibold">{names[last.slug]}</span>
      </span>
      <svg viewBox="0 0 24 24" width="20" height="20" aria-hidden="true" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="shrink-0 text-muted transition-transform group-hover:translate-x-0.5 motion-reduce:transition-none">
        <path d="M5 12h14m-5-5 5 5-5 5" />
      </svg>
    </a>
  );
}
