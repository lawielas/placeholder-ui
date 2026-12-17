"use client";

import Link from "next/link";
import { useSyncExternalStore } from "react";

import { readLastStudio, subscribeToLastStudio } from "@/lib/last-studio";

type StudioLinkProps = {
  /** slug → component name, for components that still exist. */
  names: Record<string, string>;
  className?: string;
  /** Show the component's name visually only from the lg breakpoint (header). */
  compact?: boolean;
  onClick?: () => void;
};

/**
 * "Open studio": the gallery on a first visit; afterwards "Continue: Glass
 * Card", back to the last component customized, with its settings. The
 * server and first render always use the gallery, so there's no mismatch.
 */
export function StudioLink({ names, className, compact = false, onClick }: StudioLinkProps) {
  const last = useSyncExternalStore(subscribeToLastStudio, readLastStudio, () => null);
  const name = last && Object.hasOwn(names, last.slug) ? names[last.slug] : null;

  if (!last || !name) {
    return (
      <Link href="/components" className={className} onClick={onClick}>
        Open studio
      </Link>
    );
  }

  // A full page load, like opening a shared studio link: the studio reads its
  // settings from the URL on load, which a client-side navigation can miss.
  return (
    <a href={`/components/${last.slug}${last.search}`} className={className} onClick={onClick}>
      Continue<span className={compact ? "sr-only lg:not-sr-only" : undefined}>: {name}</span>
    </a>
  );
}
