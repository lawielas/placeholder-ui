"use client";

import Link from "next/link";
import { useState } from "react";

import { requireColor } from "@/colors/colors";
import type { Palette } from "@/colors/types";
import { PaletteMock, ProportionBar } from "@/colors/ui/swatches";

/**
 * A taste of the Colors section on the homepage: pick a palette and see it
 * on a small page, with its 60-30-10 split and the reason it works.
 */
export function ColorsSpotlight({ palettes }: { palettes: Palette[] }) {
  const [index, setIndex] = useState(0);
  const palette = palettes[index];
  if (!palette) return null;

  return (
    <div className="space-y-5">
      <div
        role="group"
        aria-label="Try a palette"
        className="flex flex-wrap gap-2"
      >
        {palettes.map((option, i) => (
          <button
            key={option.slug}
            type="button"
            aria-pressed={i === index}
            onClick={() => setIndex(i)}
            className="inline-flex items-center gap-2 rounded-full border border-line bg-surface py-1.5 pr-3.5 pl-2 text-sm font-medium text-ink-soft transition-colors hover:border-line-strong aria-pressed:border-ink aria-pressed:bg-ink aria-pressed:text-on-ink"
          >
            <Dots palette={option} />
            {option.name}
          </button>
        ))}
      </div>

      <div className="grid grid-cols-1 gap-5 sm:grid-cols-[minmax(0,1.1fr)_minmax(0,1fr)]">
        <PaletteMock palette={palette} />
        <div className="flex min-w-0 flex-col gap-4">
          <ProportionBar palette={palette} labelled={false} />
          <p aria-live="polite" className="text-sm text-pretty text-ink-soft">
            <span className="font-semibold text-ink">{palette.name}.</span>{" "}
            {palette.why}
          </p>
          <Link
            href={`/colors/brands/${palette.slug}`}
            className="mt-auto text-sm font-medium text-accent hover:underline"
          >
            See {palette.name} on real components →
          </Link>
        </div>
      </div>
    </div>
  );
}

/** Three overlapping dots: base, support and accent. */
function Dots({ palette }: { palette: Palette }) {
  const roles = [palette.base, palette.support, palette.accent];
  return (
    <span aria-hidden="true" className="flex -space-x-1.5">
      {roles.map((slug) => (
        <span
          key={slug}
          className="size-4 rounded-full ring-2 ring-surface"
          style={{ backgroundColor: requireColor(slug).hex }}
        />
      ))}
    </span>
  );
}
