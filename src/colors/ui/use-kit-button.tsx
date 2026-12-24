"use client";

import Link from "next/link";
import { useState } from "react";

import type { BrandKit } from "@/studio/brand-kit";
import { setBrandKit } from "@/studio/brand-kit-store";

/**
 * Make these colors the brand kit, so every component in the gallery and
 * the studio shows them. The kit stays in this browser, as before.
 */
export function UseKitButton({ kit, name }: { kit: BrandKit; name: string }) {
  const [applied, setApplied] = useState(false);

  return (
    <div className="flex flex-wrap items-center gap-3">
      <button
        type="button"
        onClick={() => {
          setBrandKit({ kit, enabled: true });
          setApplied(true);
        }}
        className="rounded-lg bg-ink px-4 py-2.5 text-sm font-medium text-on-ink transition-colors hover:bg-ink-soft"
      >
        Use as my brand kit
      </button>
      <p role="status" className="text-sm text-ink-soft">
        {applied ? (
          <>
            {name} is your brand kit now.{" "}
            <Link
              href="/components"
              className="font-medium text-accent-strong underline underline-offset-2"
            >
              See it on every component
            </Link>
          </>
        ) : null}
      </p>
    </div>
  );
}
