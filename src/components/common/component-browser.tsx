"use client";

import { useEffect, useId, useRef, useState, type ReactNode } from "react";

import { filterComponents, type SearchableComponent } from "@/lib/search";

export interface BrowserItem extends SearchableComponent {
  /** The pre-rendered card (rendered on the server, filtered here). */
  card: ReactNode;
}

interface ComponentBrowserProps {
  items: BrowserItem[];
  categories: { id: string; label: string }[];
}

function isTypingTarget(target: EventTarget | null) {
  return (
    target instanceof HTMLElement &&
    (target.isContentEditable ||
      ["INPUT", "TEXTAREA", "SELECT"].includes(target.tagName))
  );
}

export function ComponentBrowser({ items, categories }: ComponentBrowserProps) {
  const [query, setQuery] = useState("");
  const [category, setCategory] = useState<string | null>(null);
  const inputRef = useRef<HTMLInputElement>(null);
  const searchId = useId();

  const results = filterComponents(items, query, category);
  const counts = new Map(
    categories.map((item) => [
      item.id,
      items.filter((entry) => entry.category === item.id).length,
    ]),
  );
  const visibleCategories = categories.filter((item) => counts.get(item.id));
  const filtered = query.trim() !== "" || category !== null;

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

  function clear() {
    setQuery("");
    setCategory(null);
    inputRef.current?.focus();
  }

  const chip =
    "inline-flex items-center gap-1.5 rounded-full border px-3 py-1.5 text-sm font-medium transition-colors aria-pressed:border-ink aria-pressed:bg-ink aria-pressed:text-white";

  return (
    <div className="space-y-8">
      <div className="space-y-4">
        <div className="relative max-w-xl">
          <label htmlFor={searchId} className="sr-only">
            Search components
          </label>
          <svg
            viewBox="0 0 24 24"
            aria-hidden="true"
            className="pointer-events-none absolute top-1/2 left-4 size-5 -translate-y-1/2 text-muted"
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
            className="h-12 w-full rounded-xl border border-line bg-surface pr-12 pl-12 text-[15px] shadow-xs transition-colors placeholder:text-muted hover:border-line-strong focus-visible:border-accent focus-visible:outline-3 focus-visible:outline-accent/15 [&::-webkit-search-cancel-button]:hidden"
          />
          {query ? (
            <button
              type="button"
              onClick={() => {
                setQuery("");
                inputRef.current?.focus();
              }}
              aria-label="Clear search"
              className="absolute top-1/2 right-3 grid size-7 -translate-y-1/2 place-items-center rounded-md text-muted hover:bg-canvas hover:text-ink"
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
              className="absolute top-1/2 right-4 -translate-y-1/2 rounded-md border border-line bg-canvas px-1.5 py-0.5 font-mono text-xs text-muted"
            >
              /
            </kbd>
          )}
        </div>

        <div
          role="group"
          aria-label="Filter by category"
          className="flex flex-wrap gap-2"
        >
          <button
            type="button"
            aria-pressed={category === null}
            onClick={() => setCategory(null)}
            className={`${chip} border-line bg-surface text-ink-soft hover:border-line-strong`}
          >
            All
            <span className="text-xs text-muted tabular-nums [[aria-pressed=true]_&]:text-white/75">
              {items.length}
            </span>
          </button>
          {visibleCategories.map((item) => (
            <button
              key={item.id}
              type="button"
              aria-pressed={category === item.id}
              onClick={() => setCategory(category === item.id ? null : item.id)}
              className={`${chip} border-line bg-surface text-ink-soft hover:border-line-strong`}
            >
              {item.label}
              <span className="text-xs text-muted tabular-nums [[aria-pressed=true]_&]:text-white/75">
                {counts.get(item.id)}
              </span>
            </button>
          ))}
        </div>
      </div>

      <p aria-live="polite" className="text-sm text-muted">
        {filtered
          ? `${results.length} of ${items.length} components`
          : `${items.length} components`}
      </p>

      {results.length > 0 ? (
        <ul className="grid gap-5 md:grid-cols-2 xl:grid-cols-3">
          {results.map((item) => (
            <li key={item.slug} className="flex min-w-0">
              {item.card}
            </li>
          ))}
        </ul>
      ) : (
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
      )}
    </div>
  );
}
