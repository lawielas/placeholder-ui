"use client";

import { useDeferredValue, useEffect, useId, useRef, useState } from "react";

/**
 * Pick any of Lucide's ~2,200 icons. The catalog (one SVG path per icon) is
 * loaded only when the picker first opens, and the component stores just the
 * chosen path, so copied code carries only the icons people picked.
 */

type CatalogIcon = { n: string; d: string; t: string };

let catalogPromise: Promise<CatalogIcon[]> | null = null;

export function loadIconCatalog() {
  catalogPromise ??= import("../icons/catalog.generated.json").then(
    (module) => module.default as CatalogIcon[],
  );
  return catalogPromise;
}

const SHOWN = 120;

export function IconGlyph({
  d,
  className = "size-5",
}: {
  d: string;
  className?: string;
}) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth={2}
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
      className={className}
    >
      <path d={d} />
    </svg>
  );
}

function iconName(catalog: CatalogIcon[] | null, d: string) {
  return catalog?.find((icon) => icon.d === d)?.n.replaceAll("-", " ") ?? null;
}

interface IconPickerProps {
  id?: string;
  value: string;
  /** What the icon is for: "Feature 2 icon". Names the button and dialog. */
  label: string;
  describedBy?: string;
  onChange: (path: string) => void;
}

export function IconPicker({
  id,
  value,
  label,
  describedBy,
  onChange,
}: IconPickerProps) {
  const dialogRef = useRef<HTMLDialogElement>(null);
  const searchRef = useRef<HTMLInputElement>(null);
  const titleId = useId();
  const countId = useId();
  const [catalog, setCatalog] = useState<CatalogIcon[] | null>(null);
  const [query, setQuery] = useState("");
  const deferredQuery = useDeferredValue(query);
  const [failed, setFailed] = useState(false);

  // Name the current icon once the catalog has loaded (for any picker).
  useEffect(() => {
    if (catalogPromise)
      void catalogPromise.then(setCatalog, () => setFailed(true));
  }, []);

  function open() {
    loadIconCatalog().then(setCatalog, () => setFailed(true));
    setQuery("");
    dialogRef.current?.showModal();
    searchRef.current?.focus();
  }

  function choose(d: string) {
    onChange(d);
    dialogRef.current?.close();
  }

  const words = deferredQuery.trim().toLowerCase().split(/\s+/).filter(Boolean);
  const matches = (catalog ?? []).filter((icon) =>
    words.every((word) => icon.n.includes(word) || icon.t.includes(word)),
  );
  // Exact and prefix name matches first.
  if (words.length > 0) {
    const rank = (icon: CatalogIcon) =>
      icon.n === words.join("-") ? 0 : icon.n.startsWith(words[0]) ? 1 : 2;
    matches.sort((a, b) => rank(a) - rank(b));
  }
  const shown = matches.slice(0, SHOWN);
  const currentName = iconName(catalog, value);

  return (
    <>
      <button
        id={id}
        type="button"
        onClick={open}
        aria-haspopup="dialog"
        aria-describedby={describedBy}
        className="flex w-full items-center gap-3 rounded-lg border border-line bg-surface px-3 py-2 text-left text-sm text-ink shadow-xs transition-colors hover:border-line-strong focus-visible:border-accent focus-visible:outline-2 focus-visible:outline-accent/20"
      >
        <span className="grid size-8 shrink-0 place-items-center rounded-md bg-canvas text-ink">
          <IconGlyph d={value} />
        </span>
        <span className="min-w-0 flex-1 truncate">
          <span className="sr-only">{label}:</span>{" "}
          {currentName ?? "Custom icon"}
        </span>
        <span className="text-xs font-medium text-accent">Change</span>
      </button>

      <dialog
        ref={dialogRef}
        aria-labelledby={titleId}
        onClick={(event) => {
          if (event.target === event.currentTarget) event.currentTarget.close();
        }}
        className="m-auto w-[min(36rem,calc(100vw-2rem))] rounded-2xl border border-line bg-surface p-0 text-ink shadow-2xl backdrop:bg-black/40"
      >
        <div className="flex items-center justify-between gap-3 border-b border-line px-5 py-4">
          <h2 id={titleId} className="font-display text-base font-semibold">
            {label}
          </h2>
          <button
            type="button"
            onClick={() => dialogRef.current?.close()}
            className="rounded-md px-2 py-1 text-sm font-medium text-ink-soft hover:bg-canvas"
          >
            Close
          </button>
        </div>
        <div className="space-y-3 px-5 pt-4">
          <label className="block">
            <span className="sr-only">Search icons</span>
            <input
              ref={searchRef}
              type="search"
              value={query}
              onChange={(event) => setQuery(event.target.value)}
              placeholder="Search icons: arrow, chart, user…"
              aria-describedby={countId}
              className="w-full rounded-lg border border-line-strong bg-surface px-3 py-2 text-sm shadow-xs focus-visible:border-accent focus-visible:outline-2 focus-visible:outline-accent/20"
            />
          </label>
          <p id={countId} aria-live="polite" className="text-xs text-muted">
            {failed
              ? "The icons couldn't load. Check your connection and try again."
              : !catalog
                ? "Loading icons…"
                : matches.length === 0
                  ? `No icons match “${query.trim()}”.`
                  : matches.length > SHOWN
                    ? `Showing ${SHOWN} of ${matches.length} icons. Search to narrow them down.`
                    : `${matches.length} icon${matches.length === 1 ? "" : "s"}.`}
          </p>
        </div>
        <ul className="grid max-h-[50vh] grid-cols-[repeat(auto-fill,minmax(3rem,1fr))] gap-1.5 overflow-y-auto px-5 py-3">
          {shown.map((icon) => {
            const selected = icon.d === value;
            return (
              <li key={icon.n}>
                <button
                  type="button"
                  title={icon.n}
                  aria-label={icon.n.replaceAll("-", " ")}
                  aria-current={selected || undefined}
                  onClick={() => choose(icon.d)}
                  className={`grid aspect-square w-full place-items-center rounded-lg border transition-colors focus-visible:outline-2 focus-visible:outline-accent ${
                    selected
                      ? "border-accent bg-accent/10 text-accent"
                      : "border-transparent text-ink hover:border-line hover:bg-canvas"
                  }`}
                >
                  <IconGlyph d={icon.d} />
                </button>
              </li>
            );
          })}
        </ul>
        <p className="border-t border-line px-5 py-3 text-xs text-muted">
          Icons by{" "}
          <a
            href="https://lucide.dev"
            target="_blank"
            rel="noreferrer"
            className="underline"
          >
            Lucide
          </a>{" "}
          (ISC license). Only the icons you pick go into your code.
        </p>
      </dialog>
    </>
  );
}
