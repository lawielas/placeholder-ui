"use client";

import { useEffect, useId, useRef, useState, type ReactNode } from "react";

import { filterComponents, type SearchableComponent } from "@/lib/search";
import { useEarlyText } from "@/lib/use-early-text";

export interface BrowserItem extends SearchableComponent {
  /** The pre-rendered card (rendered on the server, filtered here). */
  card: ReactNode;
  /**
   * Card width: small (four to a row), medium (three, for richer previews
   * like cards and backgrounds) or wide (two, for whole page sections).
   */
  size?: CardSize;
}

interface ComponentBrowserProps {
  items: BrowserItem[];
  categories: { id: string; label: string }[];
  /** Extra controls for the sticky toolbar, beside search. */
  toolbar?: ReactNode;
}

export type CardSize = "small" | "medium" | "wide";

/** How many of each category the overview shows before "See all": a row or two. */
const OVERVIEW_COUNT: Record<CardSize, number> = { small: 4, medium: 3, wide: 4 };

/** Column spans on a 12-column grid (from lg) or a 2-column one (sm). */
const SPAN: Record<CardSize, string> = {
  small: "lg:col-span-4 xl:col-span-3",
  medium: "lg:col-span-4",
  wide: "sm:col-span-2 lg:col-span-12 xl:col-span-6",
};

function isTypingTarget(target: EventTarget | null) {
  return (
    target instanceof HTMLElement &&
    (target.isContentEditable ||
      ["INPUT", "TEXTAREA", "SELECT"].includes(target.tagName))
  );
}

/**
 * Small components sit four to a row, medium three, wide two. Dense flow
 * lets smaller cards fill the gaps in mixed search results.
 */
function CardGrid({ items }: { items: BrowserItem[] }) {
  return (
    <ul className="grid grid-flow-row-dense gap-4 sm:grid-cols-2 lg:grid-cols-12">
      {items.map((item) => (
        <li
          key={item.slug}
          className={`flex min-w-0 ${SPAN[item.size ?? "small"]}`}
        >
          {item.card}
        </li>
      ))}
    </ul>
  );
}

export function ComponentBrowser({
  items,
  categories,
  toolbar,
}: ComponentBrowserProps) {
  const [query, setQuery] = useState("");
  const [category, setCategory] = useState<string | null>(null);
  const inputRef = useRef<HTMLInputElement>(null);
  useEarlyText(inputRef, setQuery);
  const resultsRef = useRef<HTMLDivElement>(null);
  const headingRef = useRef<HTMLHeadingElement>(null);
  const focusHeading = useRef(false);
  const searchId = useId();
  const headingId = useId();

  const searching = query.trim() !== "";
  const results = filterComponents(items, query, category);
  const counts = new Map(
    categories.map((item) => [
      item.id,
      items.filter((entry) => entry.category === item.id).length,
    ]),
  );
  const visibleCategories = categories.filter((item) => counts.get(item.id));
  const activeCategory = categories.find((item) => item.id === category);
  const filtered = searching || category !== null;

  // "/" focuses search from anywhere on the page.
  useEffect(() => {
    function onKeyDown(event: KeyboardEvent) {
      if (event.key !== "/" || event.metaKey || event.ctrlKey || event.altKey)
        return;
      if (isTypingTarget(event.target)) return;
      event.preventDefault();
      inputRef.current?.focus();
    }
    document.addEventListener("keydown", onKeyDown);
    return () => document.removeEventListener("keydown", onKeyDown);
  }, []);

  // After "See all", the button is gone: move focus to the new heading.
  useEffect(() => {
    if (!focusHeading.current) return;
    focusHeading.current = false;
    headingRef.current?.focus({ preventScroll: true });
  }, [category]);

  /** Switch category and, if the results start above the fold, go back to them. */
  function showCategory(id: string | null, moveFocus = false) {
    focusHeading.current = moveFocus && id !== null;
    setCategory(id);
    const top = resultsRef.current?.getBoundingClientRect().top ?? 0;
    if (top < 0) {
      const reduce = window.matchMedia(
        "(prefers-reduced-motion: reduce)",
      ).matches;
      resultsRef.current?.scrollIntoView({
        behavior: reduce ? "auto" : "smooth",
        block: "start",
      });
    }
  }

  function clear() {
    setQuery("");
    setCategory(null);
    inputRef.current?.focus();
  }

  const chip =
    "inline-flex shrink-0 items-center gap-1.5 rounded-full border border-line bg-surface px-3 py-1 text-sm font-medium text-ink-soft transition-colors hover:border-line-strong aria-pressed:border-ink aria-pressed:bg-ink aria-pressed:text-on-ink";
  const count =
    "text-xs text-muted tabular-nums [[aria-pressed=true]_&]:text-on-ink/75";

  return (
    <div className="space-y-5">
      {/* Stays in reach while you scroll (on larger screens, where there's room). */}
      <div className="-mx-2 space-y-3 rounded-2xl border border-line bg-surface/90 p-3 shadow-sm backdrop-blur-md md:sticky md:top-16 md:z-20">
        <div className="flex flex-wrap items-center gap-x-5 gap-y-3">
          <div className="relative min-w-60 flex-1">
            <label htmlFor={searchId} className="sr-only">
              Search components
            </label>
            <svg
              viewBox="0 0 24 24"
              aria-hidden="true"
              className="pointer-events-none absolute top-1/2 left-3.5 size-4.5 -translate-y-1/2 text-muted"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
              strokeLinecap="round"
            >
              <circle cx="11" cy="11" r="7" />
              <path d="m20 20-3.5-3.5" />
            </svg>
            <input
              ref={inputRef}
              id={searchId}
              type="search"
              value={query}
              onChange={(event) => setQuery(event.target.value)}
              onKeyDown={(event) => {
                if (event.key === "Escape" && query) {
                  event.preventDefault();
                  setQuery("");
                }
              }}
              placeholder="Search by name, tag or category…"
              autoComplete="off"
              spellCheck={false}
              className="h-10 w-full rounded-xl border border-line bg-surface pr-11 pl-10 text-[15px] transition-colors placeholder:text-muted hover:border-line-strong focus-visible:border-accent focus-visible:outline-3 focus-visible:outline-accent/15 [&::-webkit-search-cancel-button]:hidden"
            />
            {query ? (
              <button
                type="button"
                onClick={() => {
                  setQuery("");
                  inputRef.current?.focus();
                }}
                aria-label="Clear search"
                className="absolute top-1/2 right-2 grid size-7 -translate-y-1/2 place-items-center rounded-md text-muted hover:bg-canvas hover:text-ink"
              >
                <svg
                  viewBox="0 0 24 24"
                  aria-hidden="true"
                  className="size-4"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2"
                  strokeLinecap="round"
                >
                  <path d="M18 6 6 18M6 6l12 12" />
                </svg>
              </button>
            ) : (
              <kbd
                aria-hidden="true"
                className="absolute top-1/2 right-3 -translate-y-1/2 rounded-md border border-line bg-canvas px-1.5 py-0.5 font-mono text-xs text-muted"
              >
                /
              </kbd>
            )}
          </div>
          {toolbar}
        </div>

        <div
          role="group"
          aria-label="Filter by category"
          className="-mx-1 flex gap-2 overflow-x-auto px-1 pb-0.5"
        >
          <button
            type="button"
            aria-pressed={category === null}
            onClick={() => showCategory(null)}
            className={chip}
          >
            All
            <span className={count}>{items.length}</span>
          </button>
          {visibleCategories.map((item) => (
            <button
              key={item.id}
              type="button"
              aria-pressed={category === item.id}
              onClick={() =>
                showCategory(category === item.id ? null : item.id)
              }
              className={chip}
            >
              {item.label}
              <span className={count}>{counts.get(item.id)}</span>
            </button>
          ))}
        </div>
      </div>

      <div ref={resultsRef} className="scroll-mt-48 space-y-8 [&>p+*]:mt-3!">
        <p aria-live="polite" className="text-sm text-muted">
          {filtered
            ? `${results.length} of ${items.length} components`
            : `${items.length} components in ${visibleCategories.length} categories`}
        </p>

        {results.length === 0 ? (
          <div className="rounded-2xl border border-dashed border-line-strong bg-surface px-6 py-16 text-center">
            <p className="font-display text-lg font-semibold">
              No components match
            </p>
            <p className="mt-1 text-sm text-muted">
              Try a different word, like “button”, “card” or “loading”.
            </p>
            <button
              type="button"
              onClick={clear}
              className="mt-5 rounded-lg border border-line px-3.5 py-2 text-sm font-medium transition-colors hover:border-accent hover:text-accent"
            >
              Clear filters
            </button>
          </div>
        ) : searching ? (
          // Ranked by relevance, so one list rather than sections.
          <CardGrid items={results} />
        ) : activeCategory ? (
          <section aria-labelledby={headingId} className="space-y-5">
            <h2
              ref={headingRef}
              id={headingId}
              tabIndex={-1}
              className="font-display text-2xl font-semibold tracking-tight focus:outline-none"
            >
              {activeCategory.label}
            </h2>
            <CardGrid items={results} />
          </section>
        ) : (
          // The overview: a few of each, under headings you can jump between.
          visibleCategories.map((item) => {
            const inCategory = results.filter(
              (entry) => entry.category === item.id,
            );
            const total = inCategory.length;
            const shown = OVERVIEW_COUNT[inCategory[0]?.size ?? "small"];
            return (
              <section
                key={item.id}
                aria-labelledby={`${headingId}-${item.id}`}
                className="space-y-5 pt-2"
              >
                <div className="flex flex-wrap items-baseline justify-between gap-x-4 gap-y-1 border-b border-line pb-3">
                  <h2
                    id={`${headingId}-${item.id}`}
                    className="font-display text-2xl font-semibold tracking-tight"
                  >
                    {item.label}{" "}
                    <span className="text-base font-normal text-muted tabular-nums">
                      {total}
                    </span>
                  </h2>
                  {total > shown && (
                    <button
                      type="button"
                      onClick={() => showCategory(item.id, true)}
                      className="shrink-0 rounded-md text-sm font-medium text-accent hover:underline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent"
                    >
                      See all {total} {item.label.toLowerCase()}{" "}
                      <span aria-hidden="true">→</span>
                    </button>
                  )}
                </div>
                <CardGrid items={inCategory.slice(0, shown)} />
              </section>
            );
          })
        )}
      </div>
    </div>
  );
}
