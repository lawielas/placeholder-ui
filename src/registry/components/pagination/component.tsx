"use client";

import { useState, type ComponentPropsWithoutRef, type CSSProperties, type MouseEvent, type ReactNode } from "react";

import { Icon } from "../../shared/parts/icon";

export type PaginationConfig = {
  pageCount: number;
  siblings: number;
  previousLabel: string;
  nextLabel: string;
  showLabels: boolean;
  look: "filled" | "outline";
  surfaceColor: string;
  textColor: string;
  accentColor: string;
  onAccentColor: string;
  borderColor: string;
  borderRadius: number;
  size: number;
};

export const paginationDefaults: PaginationConfig = {
  // @pui-defaults-start
  pageCount: 24,
  siblings: 1,
  previousLabel: "Previous",
  nextLabel: "Next",
  showLabels: true,
  look: "filled",
  surfaceColor: "#FFFFFF",
  textColor: "#1C1917",
  accentColor: "#1C1917",
  onAccentColor: "#FFFFFF",
  borderColor: "#D6D3D1",
  borderRadius: 8,
  size: 40,
  // @pui-defaults-end
};

type PaginationProps = Partial<PaginationConfig> &
  Omit<ComponentPropsWithoutRef<"nav">, "onChange"> & {
    /** The current page (from 1), to control it yourself. */
    page?: number;
    defaultPage?: number;
    onPageChange?: (page: number) => void;
    /** Makes real links, e.g. (page) => `/posts?page=${page}`: better for sharing and search engines. */
    getHref?: (page: number) => string;
  };

/** The pages to show, with null for a gap. Always the same length, so buttons don't move under the pointer. */
function visiblePages(page: number, count: number, siblings: number): (number | null)[] {
  const range = (from: number, to: number) => Array.from({ length: Math.max(0, to - from + 1) }, (_, i) => from + i);
  const slots = siblings * 2 + 5; // first, last, current and two gaps
  if (count <= slots) return range(1, count);
  const edge = slots - 2;
  if (page <= edge - siblings) return [...range(1, edge), null, count];
  if (page > count - edge + siblings) return [1, null, ...range(count - edge + 1, count)];
  return [1, null, ...range(page - siblings, page + siblings), null, count];
}

/** Page numbers with the first, the last and the neighbors of the current one. Narrow spaces show "3 of 24" instead. */
export function Pagination({
  pageCount = paginationDefaults.pageCount,
  siblings = paginationDefaults.siblings,
  previousLabel = paginationDefaults.previousLabel,
  nextLabel = paginationDefaults.nextLabel,
  showLabels = paginationDefaults.showLabels,
  look = paginationDefaults.look,
  surfaceColor = paginationDefaults.surfaceColor,
  textColor = paginationDefaults.textColor,
  accentColor = paginationDefaults.accentColor,
  onAccentColor = paginationDefaults.onAccentColor,
  borderColor = paginationDefaults.borderColor,
  borderRadius = paginationDefaults.borderRadius,
  size = paginationDefaults.size,
  page: controlled,
  defaultPage = 1,
  onPageChange,
  getHref,
  className = "",
  style,
  ...props
}: PaginationProps) {
  const [inner, setInner] = useState(defaultPage);
  const count = Math.max(1, Math.floor(pageCount));
  const page = Math.min(count, Math.max(1, controlled ?? inner));

  const button =
    "inline-flex shrink-0 cursor-pointer items-center justify-center gap-1.5 border text-sm font-medium tabular-nums transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--pg-accent)] motion-reduce:transition-none";
  const idle = "border-[var(--pg-border)] bg-[var(--pg-surface)] hover:border-[var(--pg-accent)]";
  const box: CSSProperties = { height: size, minWidth: size, borderRadius };

  /** A link when there's an address for the page, a button otherwise. */
  function control(target: number, content: ReactNode, options: { label?: string; current?: boolean; padded?: boolean } = {}) {
    const disabled = target < 1 || target > count;
    const shared = {
      "aria-label": options.label,
      "aria-current": options.current ? ("page" as const) : undefined,
      className: `${button} ${options.padded ? "px-3" : "px-1.5"} ${
        options.current
          ? look === "filled"
            ? "border-[var(--pg-accent)] bg-[var(--pg-accent)] text-[var(--pg-on-accent)]"
            : "border-[var(--pg-accent)] bg-[var(--pg-surface)] shadow-[inset_0_0_0_1px_var(--pg-accent)]"
          : idle
      } ${disabled ? "pointer-events-none opacity-45" : ""}`,
      style: box,
    };
    const go = () => {
      setInner(target);
      onPageChange?.(target);
    };
    if (getHref && !disabled) {
      return (
        <a
          {...shared}
          href={getHref(target)}
          onClick={(event: MouseEvent) => {
            // Leave "open in a new tab" alone.
            if (!event.metaKey && !event.ctrlKey && !event.shiftKey) go();
          }}
        >
          {content}
        </a>
      );
    }
    return (
      // aria-disabled, not disabled: focus stays put when you reach the end.
      <button {...shared} type="button" aria-disabled={disabled || undefined} onClick={() => !disabled && go()}>
        {content}
      </button>
    );
  }

  const step = (target: number, label: string, d: string, before: boolean) =>
    control(
      target,
      <>
        {before && <Icon d={d} className="size-4 rtl:rotate-180" />}
        {showLabels && <span className="hidden @lg:inline">{label}</span>}
        {!before && <Icon d={d} className="size-4 rtl:rotate-180" />}
      </>,
      { label, padded: showLabels },
    );

  return (
    <nav
      aria-label="Pages"
      {...props}
      className={`@container w-full ${className}`}
      style={
        {
          color: textColor,
          "--pg-accent": accentColor,
          "--pg-on-accent": onAccentColor,
          "--pg-border": borderColor,
          "--pg-surface": surfaceColor,
          ...style,
        } as CSSProperties
      }
    >
      <ul className="m-0 flex list-none items-center justify-center gap-1.5 p-0">
        <li>{step(page - 1, previousLabel, "m15 18-6-6 6-6", true)}</li>
        <li className="@md:hidden">
          <span
            className="inline-flex items-center border px-3 text-sm font-medium tabular-nums"
            style={{ ...box, backgroundColor: surfaceColor, borderColor }}
          >
            {page} of {count}
          </span>
        </li>
        {visiblePages(page, count, siblings).map((item, index) => (
          <li key={item ?? `gap-${index}`} className="hidden @md:block">
            {item === null ? (
              <span aria-hidden="true" className="inline-flex items-center justify-center text-sm" style={{ ...box, backgroundColor: surfaceColor }}>
                …
              </span>
            ) : (
              control(item, item, { label: `Page ${item}`, current: item === page })
            )}
          </li>
        ))}
        <li>{step(page + 1, nextLabel, "m9 18 6-6-6-6", false)}</li>
      </ul>
      <p role="status" className="sr-only">
        Page {page} of {count}
      </p>
    </nav>
  );
}
