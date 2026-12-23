"use client";

import { useRouter } from "next/navigation";
import { useCallback, useEffect, useId, useRef, useState, useSyncExternalStore, type KeyboardEvent, type MouseEvent } from "react";

import { searchSite, type SearchEntry } from "@/lib/site-search";

const never = () => () => {};
const isApple = () => /mac|iphone|ipad/i.test(navigator.platform);

// One download per visit, shared by every open.
let loading: Promise<SearchEntry[]> | null = null;
function loadIndex() {
  loading ??= fetch("/search-index.json")
    .then((response) => {
      if (!response.ok) throw new Error(`Search index: ${response.status}`);
      return response.json() as Promise<SearchEntry[]>;
    })
    .catch((error: unknown) => {
      loading = null; // Let the next open try again.
      throw error;
    });
  return loading;
}

const GLASS = (
  <svg viewBox="0 0 24 24" aria-hidden="true" className="size-4 shrink-0" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round">
    <circle cx="11" cy="11" r="7" />
    <path d="m20 20-3.5-3.5" />
  </svg>
);

/** Search across components, colors, palettes, fonts, pairings and docs. ⌘K or Ctrl+K opens it. */
export function SiteSearch() {
  const id = useId();
  const router = useRouter();
  const dialogRef = useRef<HTMLDialogElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);
  const [entries, setEntries] = useState<SearchEntry[] | null>(null);
  const [failed, setFailed] = useState(false);
  const [query, setQuery] = useState("");
  const [active, setActive] = useState(0);
  const apple = useSyncExternalStore(never, isApple, () => true);

  const load = useCallback(() => {
    setFailed(false);
    loadIndex().then(setEntries, () => setFailed(true));
  }, []);

  const open = useCallback(() => {
    if (dialogRef.current?.open) return;
    load();
    setQuery("");
    setActive(0);
    dialogRef.current?.showModal();
    inputRef.current?.focus();
  }, [load]);

  useEffect(() => {
    function onKeyDown(event: globalThis.KeyboardEvent) {
      if (event.key.toLowerCase() !== "k" || !(event.metaKey || event.ctrlKey) || event.shiftKey || event.altKey) return;
      event.preventDefault();
      // The gallery shows a live Command Palette that listens for the same keys.
      event.stopImmediatePropagation();
      if (dialogRef.current?.open) dialogRef.current.close();
      else open();
    }
    window.addEventListener("keydown", onKeyDown, { capture: true });
    return () => window.removeEventListener("keydown", onKeyDown, { capture: true });
  }, [open]);

  const groups = entries ? searchSite(entries, query) : [];
  const results = groups.flatMap((group) => group.entries);
  const current = Math.min(active, Math.max(0, results.length - 1));
  const optionId = (index: number) => `${id}-option-${index}`;

  useEffect(() => {
    document.getElementById(`${id}-option-${current}`)?.scrollIntoView?.({ block: "nearest" });
  }, [current, id, query]);

  function go(entry: SearchEntry | undefined, event: KeyboardEvent | MouseEvent) {
    if (!entry) return;
    if (event.metaKey || event.ctrlKey) {
      window.open(entry.href, "_blank", "noopener");
      return;
    }
    dialogRef.current?.close();
    router.push(entry.href);
  }

  function onInputKeyDown(event: KeyboardEvent<HTMLInputElement>) {
    // Enter while composing (Japanese, Chinese...) picks a character, not a result.
    if (event.nativeEvent.isComposing) return;
    const last = results.length - 1;
    if (event.key === "ArrowDown") setActive(current >= last ? 0 : current + 1);
    else if (event.key === "ArrowUp") setActive(current <= 0 ? Math.max(0, last) : current - 1);
    else if (event.key === "Enter") go(results[current], event);
    else return;
    event.preventDefault();
  }

  return (
    <>
      <button
        type="button"
        aria-haspopup="dialog"
        onClick={open}
        onPointerEnter={() => void loadIndex().catch(() => {})}
        className="inline-flex h-9 shrink-0 items-center gap-2 rounded-lg px-2.5 text-sm text-ink-soft transition-colors hover:bg-line/60 hover:text-ink lg:ml-2 lg:border lg:border-line lg:bg-surface lg:text-muted"
      >
        {GLASS}
        <span className="sr-only lg:not-sr-only">Search</span>
        <kbd className="hidden font-sans text-xs text-muted lg:inline">
          <span className="sr-only">Shortcut: </span>
          {apple ? "⌘K" : "Ctrl K"}
        </kbd>
      </button>

      <dialog
        ref={dialogRef}
        aria-label="Search the site"
        onClick={(event) => {
          if (event.target === event.currentTarget) dialogRef.current?.close();
        }}
        className="m-auto mt-[10vh] w-[min(40rem,calc(100vw-2rem))] max-w-none overflow-hidden rounded-2xl border border-line bg-surface p-0 text-ink shadow-2xl backdrop:bg-black/50"
      >
        <div className="flex items-center gap-3 border-b border-line px-4 text-muted">
          {GLASS}
          <input
            ref={inputRef}
            type="text"
            role="combobox"
            aria-label="Search components, colors, fonts and docs"
            aria-expanded="true"
            aria-controls={`${id}-list`}
            aria-autocomplete="list"
            aria-activedescendant={results.length ? optionId(current) : undefined}
            value={query}
            placeholder="Search components, colors, fonts and docs"
            autoComplete="off"
            spellCheck={false}
            onChange={(event) => {
              setQuery(event.target.value);
              setActive(0);
            }}
            onKeyDown={onInputKeyDown}
            className="h-14 min-w-0 flex-1 bg-transparent text-base text-ink outline-none placeholder:text-muted"
          />
          <button
            type="button"
            onClick={() => dialogRef.current?.close()}
            className="shrink-0 rounded-md border border-line px-2 py-1 text-xs font-medium hover:text-ink"
          >
            Close
          </button>
        </div>

        <div id={`${id}-list`} role="listbox" aria-label="Results" className="max-h-[min(60vh,28rem)] overflow-y-auto p-2">
          {groups.map((group) => (
            <div key={group.kind} role="group" aria-labelledby={`${id}-${group.kind}`} className="pb-1">
              <div id={`${id}-${group.kind}`} className="px-3 pt-2 pb-1 text-xs font-medium text-muted">
                {group.label}
              </div>
              {group.entries.map((entry) => {
                const position = results.indexOf(entry);
                return (
                  <div
                    key={entry.href}
                    id={optionId(position)}
                    role="option"
                    aria-selected={position === current}
                    onPointerMove={() => setActive(position)}
                    onClick={(event) => go(entry, event)}
                    className="flex cursor-pointer items-center gap-3 rounded-lg px-3 py-2 aria-selected:bg-accent-soft"
                  >
                    {entry.colors && (
                      <span aria-hidden="true" className="flex h-7 w-9 shrink-0 overflow-hidden rounded-md ring-1 ring-edge">
                        {entry.colors.map((hex, i) => (
                          <span key={i} className="flex-1" style={{ backgroundColor: hex }} />
                        ))}
                      </span>
                    )}
                    <span className="min-w-0">
                      <span className="block truncate text-sm font-medium">{entry.title}</span>
                      <span className="block truncate text-xs text-ink-soft">{entry.description}</span>
                    </span>
                  </div>
                );
              })}
            </div>
          ))}
        </div>

        {results.length === 0 && (
          <div className="px-5 pt-4 pb-10 text-center text-sm text-muted">
            {failed ? (
              <>
                The search didn&apos;t load.{" "}
                <button type="button" onClick={load} className="font-medium text-accent hover:underline">
                  Try again
                </button>
              </>
            ) : entries ? (
              <>Nothing matches “{query.trim()}”. Try a shorter word, a feeling like calm, or a hex code.</>
            ) : (
              "Loading…"
            )}
          </div>
        )}
        <p role="status" className="sr-only">
          {entries && query.trim() ? `${results.length} result${results.length === 1 ? "" : "s"}` : ""}
        </p>
      </dialog>
    </>
  );
}
