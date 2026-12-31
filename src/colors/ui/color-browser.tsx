"use client";

import { useId, useRef, useState } from "react";

import {
  FAMILIES,
  FEELINGS,
  type Color,
  type Family,
  type Feeling,
} from "../types";
import { ColorCard } from "./swatches";
import { useEarlyText } from "@/lib/use-early-text";

const chip =
  "rounded-full border border-line px-3 py-1 text-sm font-medium text-ink-soft transition-colors hover:border-line-strong aria-pressed:border-accent aria-pressed:bg-accent-soft aria-pressed:text-accent-strong";

/** Every color, filtered by name, family and feeling, grouped by family. */
export function ColorBrowser({ colors }: { colors: Color[] }) {
  const [query, setQuery] = useState("");
  const searchRef = useRef<HTMLInputElement>(null);
  useEarlyText(searchRef, setQuery);
  const [family, setFamily] = useState<Family | null>(null);
  const [feeling, setFeeling] = useState<Feeling | null>(null);
  const searchId = useId();

  const q = query.trim().toLowerCase();
  const shown = colors.filter(
    (c) =>
      (!family || c.family === family) &&
      (!feeling || c.feelings.includes(feeling)) &&
      (!q ||
        c.name.toLowerCase().includes(q) ||
        c.hex.toLowerCase().includes(q.replace(/^#?/, "#")) ||
        c.family.includes(q)),
  );
  const usedFeelings = FEELINGS.filter((f) =>
    colors.some((c) => c.feelings.includes(f.id)),
  );

  return (
    <div className="space-y-6">
      <div className="space-y-4 rounded-2xl border border-line bg-surface p-4">
        <div>
          <label htmlFor={searchId} className="text-sm font-medium text-ink">
            Search colors
          </label>
          <input
            id={searchId}
            ref={searchRef}
            type="search"
            value={query}
            onChange={(event) => setQuery(event.target.value)}
            placeholder="Name or hex, like teal or #0F766E"
            className="mt-1.5 w-full rounded-lg border border-line bg-canvas px-3 py-2 text-ink placeholder:text-muted"
          />
        </div>
        <div
          role="group"
          aria-labelledby={`${searchId}-family`}
          className="space-y-2"
        >
          <p id={`${searchId}-family`} className="text-sm font-medium text-ink">
            Family
          </p>
          <div className="flex flex-wrap gap-1.5">
            {FAMILIES.map((f) => (
              <button
                key={f.id}
                type="button"
                aria-pressed={family === f.id}
                onClick={() => setFamily(family === f.id ? null : f.id)}
                className={chip}
              >
                {f.label}
              </button>
            ))}
          </div>
        </div>
        <div
          role="group"
          aria-labelledby={`${searchId}-feeling`}
          className="space-y-2"
        >
          <p
            id={`${searchId}-feeling`}
            className="text-sm font-medium text-ink"
          >
            Feeling
          </p>
          <div className="flex flex-wrap gap-1.5">
            {usedFeelings.map((f) => (
              <button
                key={f.id}
                type="button"
                aria-pressed={feeling === f.id}
                onClick={() => setFeeling(feeling === f.id ? null : f.id)}
                className={chip}
              >
                {f.label}
              </button>
            ))}
          </div>
        </div>
      </div>

      <p role="status" className="text-sm text-muted">
        {shown.length === colors.length
          ? `${colors.length} colors`
          : `${shown.length} of ${colors.length} colors`}
      </p>

      {shown.length === 0 ? (
        <p className="rounded-xl border border-dashed border-line p-8 text-center text-ink-soft">
          No colors match. Try another name or clear a filter.
        </p>
      ) : (
        FAMILIES.filter((f) => shown.some((c) => c.family === f.id)).map(
          (f) => (
            <section
              key={f.id}
              aria-labelledby={`family-${f.id}`}
              className="space-y-3"
            >
              <h2
                id={`family-${f.id}`}
                className="font-display text-xl font-semibold text-ink"
              >
                {f.label}
              </h2>
              <ul className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-4 xl:grid-cols-6">
                {shown
                  .filter((c) => c.family === f.id)
                  .map((c) => (
                    <li key={c.slug}>
                      <ColorCard color={c} />
                    </li>
                  ))}
              </ul>
            </section>
          ),
        )
      )}
    </div>
  );
}
