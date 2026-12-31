"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useId, useRef, useState, useSyncExternalStore } from "react";

import { useEarlyText } from "@/lib/use-early-text";

export type SidebarGroup = {
  id: string;
  label: string;
  items: { slug: string; name: string }[];
};

// The collapsed/expanded choice is remembered in this browser.
const COLLAPSED_KEY = "pui:studio-sidebar-collapsed";
const COLLAPSED_CHANGE = "pui:studio-sidebar-change";

function readCollapsed() {
  try {
    return window.localStorage.getItem(COLLAPSED_KEY) === "true";
  } catch {
    return false;
  }
}

function subscribeCollapsed(onChange: () => void) {
  window.addEventListener(COLLAPSED_CHANGE, onChange);
  window.addEventListener("storage", onChange);
  return () => {
    window.removeEventListener(COLLAPSED_CHANGE, onChange);
    window.removeEventListener("storage", onChange);
  };
}

function setCollapsed(value: boolean) {
  try {
    window.localStorage.setItem(COLLAPSED_KEY, String(value));
  } catch {
    // Storage blocked: the choice just isn't remembered.
  }
  window.dispatchEvent(new Event(COLLAPSED_CHANGE));
}

const PanelIcon = ({ open }: { open: boolean }) => (
  <svg viewBox="0 0 24 24" width="18" height="18" aria-hidden="true" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
    <rect x="3" y="4" width="18" height="16" rx="2.5" />
    <path d="M9 4v16" />
    <path d={open ? "m15.5 10-2 2 2 2" : "m13.5 10 2 2-2 2"} />
  </svg>
);

/** Filter box plus the grouped, collapsible list of components. */
function ComponentNav({ groups, onNavigate }: { groups: SidebarGroup[]; onNavigate?: () => void }) {
  const filterId = useId();
  const pathname = usePathname();
  const [query, setQuery] = useState("");
  const filterRef = useRef<HTMLInputElement>(null);
  useEarlyText(filterRef, setQuery);
  const activeSlug = pathname.startsWith("/components/") ? pathname.split("/")[2] : null;

  const needle = query.trim().toLowerCase();
  const filtered = groups
    .map((group) => ({
      ...group,
      items: needle ? group.items.filter((item) => item.name.toLowerCase().includes(needle)) : group.items,
    }))
    .filter((group) => group.items.length > 0);
  const total = filtered.reduce((sum, group) => sum + group.items.length, 0);

  return (
    <div className="flex flex-col gap-3">
      <div>
        <label htmlFor={filterId} className="sr-only">
          Filter components
        </label>
        <input
          ref={filterRef}
          id={filterId}
          type="search"
          value={query}
          onChange={(event) => setQuery(event.target.value)}
          placeholder="Filter components…"
          autoComplete="off"
          className="w-full rounded-lg border border-line bg-surface px-3 py-2 text-sm text-ink placeholder:text-muted focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-accent"
        />
        <p aria-live="polite" className="sr-only">
          {needle ? `${total} ${total === 1 ? "component" : "components"} found` : ""}
        </p>
      </div>

      {filtered.length === 0 && <p className="px-1 text-sm text-muted">No components match “{query.trim()}”.</p>}

      <ul className="flex flex-col gap-1">
        {filtered.map((group) => {
          const hasActive = group.items.some((item) => item.slug === activeSlug);
          return (
            <li key={group.id}>
              <details
                // Every group starts open; filtering re-opens them all.
                key={needle ? "filtered" : "all"}
                open
                className="group/category"
              >
                <summary className="flex cursor-pointer list-none items-center justify-between rounded-md px-2 py-1.5 text-xs font-semibold tracking-wide text-muted uppercase hover:text-ink focus-visible:outline-2 focus-visible:outline-accent [&::-webkit-details-marker]:hidden">
                  <span className="flex items-center gap-1.5">
                    <svg
                      viewBox="0 0 16 16"
                      width="12"
                      height="12"
                      aria-hidden="true"
                      fill="none"
                      stroke="currentColor"
                      strokeWidth="2"
                      className="transition-transform group-open/category:rotate-90 motion-reduce:transition-none"
                    >
                      <path d="m6 4 4 4-4 4" />
                    </svg>
                    {group.label}
                    {hasActive && <span className="sr-only">(current)</span>}
                  </span>
                  <span className="tabular-nums font-medium normal-case">{group.items.length}</span>
                </summary>
                <ul className="mt-0.5 mb-2 flex flex-col">
                  {group.items.map((item) => {
                    const active = item.slug === activeSlug;
                    return (
                      <li key={item.slug}>
                        <Link
                          href={`/components/${item.slug}`}
                          prefetch={false}
                          aria-current={active ? "page" : undefined}
                          onClick={onNavigate}
                          className={`block rounded-md py-1.5 pr-2 pl-7 text-sm transition-colors focus-visible:outline-2 focus-visible:outline-accent ${
                            active ? "bg-ink font-medium text-on-ink" : "text-ink-soft hover:bg-line/60 hover:text-ink"
                          }`}
                        >
                          {item.name}
                        </Link>
                      </li>
                    );
                  })}
                </ul>
              </details>
            </li>
          );
        })}
      </ul>
    </div>
  );
}

/**
 * The studio's component browser. Wide screens: a sticky sidebar that
 * collapses to a slim rail (remembered). Small screens: a "Components"
 * button that opens the list in a modal dialog (native <dialog>, so focus
 * is trapped and Escape closes it).
 */
export function StudioSidebar({ groups }: { groups: SidebarGroup[] }) {
  const panelId = useId();
  const collapsed = useSyncExternalStore(subscribeCollapsed, readCollapsed, () => false);
  const dialogRef = useRef<HTMLDialogElement>(null);
  const count = groups.reduce((sum, group) => sum + group.items.length, 0);

  const closeDialog = () => dialogRef.current?.close();

  return (
    <>
      {/* Small screens */}
      <div className="sticky top-16 z-30 border-b border-line bg-canvas/90 px-4 py-2 backdrop-blur-md lg:hidden">
        <button
          type="button"
          aria-haspopup="dialog"
          onClick={() => dialogRef.current?.showModal()}
          className="inline-flex items-center gap-2 rounded-lg border border-line bg-surface px-3 py-2 text-sm font-medium text-ink-soft hover:text-ink focus-visible:outline-2 focus-visible:outline-accent"
        >
          <PanelIcon open={false} />
          Components
          <span className="text-muted tabular-nums">{count}</span>
        </button>
      </div>
      <dialog
        ref={dialogRef}
        aria-label="Components"
        onClick={(event) => {
          // A click on the backdrop (the dialog itself, outside the panel) closes it.
          if (event.target === event.currentTarget) closeDialog();
        }}
        className="m-0 h-dvh max-h-none w-[min(20rem,85vw)] max-w-none bg-canvas p-0 text-ink shadow-2xl backdrop:bg-black/40 lg:hidden"
      >
        <div className="flex h-full flex-col">
          <div className="flex items-center justify-between border-b border-line px-4 py-3">
            <h2 className="text-sm font-semibold">Components</h2>
            <button
              type="button"
              onClick={closeDialog}
              aria-label="Close components"
              className="grid size-8 place-items-center rounded-md text-ink-soft hover:bg-line/60 hover:text-ink focus-visible:outline-2 focus-visible:outline-accent"
            >
              <svg viewBox="0 0 24 24" width="16" height="16" aria-hidden="true" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round">
                <path d="M6 6l12 12M18 6 6 18" />
              </svg>
            </button>
          </div>
          <div className="flex-1 overflow-y-auto p-4">
            <ComponentNav groups={groups} onNavigate={closeDialog} />
          </div>
        </div>
      </dialog>

      {/* Wide screens */}
      <aside
        aria-label="Components"
        className={`sticky top-16 hidden h-[calc(100dvh-4rem)] shrink-0 border-r border-line bg-canvas lg:block ${collapsed ? "w-14" : "w-64"}`}
      >
        <div className={`flex items-center border-b border-line px-3 py-2.5 ${collapsed ? "justify-center" : "justify-between"}`}>
          {!collapsed && <h2 className="px-1 text-sm font-semibold">Components</h2>}
          <button
            type="button"
            aria-expanded={!collapsed}
            aria-controls={panelId}
            aria-label={collapsed ? "Show components" : "Hide components"}
            title={collapsed ? "Show components" : "Hide components"}
            onClick={() => setCollapsed(!collapsed)}
            className="grid size-8 place-items-center rounded-md text-ink-soft hover:bg-line/60 hover:text-ink focus-visible:outline-2 focus-visible:outline-accent"
          >
            <PanelIcon open={!collapsed} />
          </button>
        </div>
        <div id={panelId} hidden={collapsed} className="h-[calc(100%-3.25rem)] overflow-y-auto p-3">
          <ComponentNav groups={groups} />
        </div>
      </aside>
    </>
  );
}
