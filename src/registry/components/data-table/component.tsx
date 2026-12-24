"use client";

import { useId, useState, type ComponentPropsWithoutRef, type CSSProperties } from "react";

import { Icon } from "../../shared/parts/icon";

export type DataTableColumn = { label: string; align: "left" | "right" };
export type DataTableRow = { cells: string[] };

export type DataTableConfig = {
  caption: string;
  columns: DataTableColumn[];
  rows: DataTableRow[];
  searchable: boolean;
  searchLabel: string;
  sortable: boolean;
  pageSize: number;
  emptyText: string;
  density: "compact" | "comfortable";
  striped: boolean;
  surfaceColor: string;
  textColor: string;
  mutedColor: string;
  accentColor: string;
  borderColor: string;
  borderRadius: number;
};

export const dataTableDefaults: DataTableConfig = {
  // @pui-defaults-start
  caption: "Invoices",
  columns: [
    { label: "Client", align: "left" },
    { label: "Status", align: "left" },
    { label: "Due", align: "left" },
    { label: "Amount", align: "right" },
  ],
  rows: [
    { cells: ["Harbor Coffee", "Paid", "2026-03-02", "$1,240.00"] },
    { cells: ["Oak & Iron", "Overdue", "2026-02-18", "$860.50"] },
    { cells: ["Studio Lumen", "Sent", "2026-04-11", "$4,300.00"] },
    { cells: ["Northwind Farms", "Paid", "2026-01-29", "$95.00"] },
    { cells: ["Paper Crane", "Draft", "2026-04-30", "$2,150.75"] },
    { cells: ["Ridge Cycling", "Sent", "2026-03-21", "$640.00"] },
    { cells: ["Salt & Stone", "Paid", "2026-02-05", "$3,075.20"] },
  ],
  searchable: true,
  searchLabel: "Search invoices",
  sortable: true,
  pageSize: 5,
  emptyText: "No invoices match your search.",
  density: "comfortable",
  striped: false,
  surfaceColor: "#FFFFFF",
  textColor: "#1C1917",
  mutedColor: "#6B6560",
  accentColor: "#1D4ED8",
  borderColor: "#E7E5E4",
  borderRadius: 14,
  // @pui-defaults-end
};

type DataTableProps = Partial<DataTableConfig> & Omit<ComponentPropsWithoutRef<"section">, "children">;

type Sort = { column: number; direction: "ascending" | "descending" };

const SEARCH = "M11 4a7 7 0 1 0 0 14 7 7 0 0 0 0-14m9 16-3.5-3.5";
const UP = "m6 15 6-6 6 6";
const DOWN = "m6 9 6 6 6-6";

/** "$1,240.50" → 1240.5, "38%" → 38. Null for anything else, like a date or "Room 12". */
function numberIn(cell: string) {
  const match = cell.trim().match(/^(-?)[^\p{L}\d\s.-]*\s*(-?)(\d[\d,]*(?:\.\d+)?|\.\d+)\s*[^\p{L}\d\s]*$/u);
  return match ? Number(`${match[1] || match[2]}${match[3].replace(/,/g, "")}`) : null;
}

const byText = new Intl.Collator("en", { numeric: true, sensitivity: "base" });

/** Numbers by value, everything else as people would order it. Empty cells always go last. */
function compare(a: string, b: string, direction: 1 | -1) {
  if (!a.trim() || !b.trim()) return Number(!a.trim()) - Number(!b.trim());
  const [x, y] = [numberIn(a), numberIn(b)];
  return direction * (x !== null && y !== null ? x - y : byText.compare(a, b));
}

/**
 * A table you can search, sort and page through. It's a real <table> with a
 * caption and header cells, so screen readers can say which column a cell is
 * in, and it scrolls inside its own frame when the space is narrow.
 */
export function DataTable({
  caption = dataTableDefaults.caption,
  columns = dataTableDefaults.columns,
  rows = dataTableDefaults.rows,
  searchable = dataTableDefaults.searchable,
  searchLabel = dataTableDefaults.searchLabel,
  sortable = dataTableDefaults.sortable,
  pageSize = dataTableDefaults.pageSize,
  emptyText = dataTableDefaults.emptyText,
  density = dataTableDefaults.density,
  striped = dataTableDefaults.striped,
  surfaceColor = dataTableDefaults.surfaceColor,
  textColor = dataTableDefaults.textColor,
  mutedColor = dataTableDefaults.mutedColor,
  accentColor = dataTableDefaults.accentColor,
  borderColor = dataTableDefaults.borderColor,
  borderRadius = dataTableDefaults.borderRadius,
  className = "",
  style,
  ...props
}: DataTableProps) {
  const id = useId();
  const [query, setQuery] = useState("");
  const [sort, setSort] = useState<Sort | null>(null);
  const [page, setPage] = useState(0);

  const terms = query.toLowerCase().split(/\s+/).filter(Boolean);
  const found = rows.filter((row) => {
    const text = row.cells.join(" ").toLowerCase();
    return terms.every((term) => text.includes(term));
  });
  if (sort) {
    const direction = sort.direction === "ascending" ? 1 : -1;
    found.sort((a, b) => compare(a.cells[sort.column] ?? "", b.cells[sort.column] ?? "", direction));
  }
  const pages = Math.max(1, Math.ceil(found.length / pageSize));
  const current = Math.min(page, pages - 1);
  const start = current * pageSize;
  const shown = found.slice(start, start + pageSize);

  function sortBy(column: number) {
    setPage(0);
    setSort((last) => ({
      column,
      direction: last?.column === column && last.direction === "ascending" ? "descending" : "ascending",
    }));
  }

  const cell = density === "compact" ? "px-4 py-2" : "px-4 py-3";
  const focus = "focus-visible:outline-2 focus-visible:outline-[var(--dt-accent)]";
  const pager = `inline-flex size-9 cursor-pointer items-center justify-center rounded-lg border border-[var(--dt-border)] hover:border-[var(--dt-accent)] aria-disabled:pointer-events-none aria-disabled:opacity-40 ${focus}`;

  return (
    <section
      {...props}
      aria-labelledby={`${id}-caption`}
      className={`w-full max-w-3xl overflow-hidden border text-sm shadow-sm ${className}`}
      style={
        {
          backgroundColor: surfaceColor,
          color: textColor,
          borderColor,
          borderRadius,
          "--dt-accent": accentColor,
          "--dt-border": borderColor,
          "--dt-tint": `color-mix(in srgb, ${textColor} 4%, transparent)`,
          ...style,
        } as CSSProperties
      }
    >
      {searchable && (
        <div className="relative border-b border-[var(--dt-border)] p-3">
          <span className="pointer-events-none absolute inset-y-0 left-6 grid place-items-center" style={{ color: mutedColor }}>
            <Icon d={SEARCH} className="size-4" />
          </span>
          <input
            type="search"
            aria-label={searchLabel}
            placeholder={searchLabel}
            value={query}
            onChange={(event) => {
              setQuery(event.target.value);
              setPage(0);
            }}
            className={`h-9 w-full rounded-lg border border-[var(--dt-border)] bg-transparent pr-3 pl-9 placeholder:text-[var(--dt-muted)] ${focus}`}
            style={{ "--dt-muted": mutedColor } as CSSProperties}
          />
        </div>
      )}

      {/* Focusable, so the keyboard can scroll it sideways. */}
      <div role="region" aria-labelledby={`${id}-caption`} tabIndex={0} className={`overflow-x-auto ${focus} -outline-offset-2`}>
        <table className="w-full border-collapse">
          <caption id={`${id}-caption`} className="sr-only">
            {caption}
          </caption>
          <thead>
            <tr>
              {columns.map((column, index) => {
                const sorted = sort?.column === index ? sort.direction : undefined;
                return (
                  <th
                    key={`${column.label}-${index}`}
                    scope="col"
                    aria-sort={sorted}
                    className={`border-b border-[var(--dt-border)] font-medium whitespace-nowrap ${sortable ? "px-2 py-1.5" : cell} ${column.align === "right" ? "text-right" : "text-left"}`}
                    style={{ color: mutedColor }}
                  >
                    {sortable ? (
                      <button
                        type="button"
                        onClick={() => sortBy(index)}
                        className={`inline-flex cursor-pointer items-center gap-1 rounded-md px-2 py-1.5 font-medium hover:bg-[var(--dt-tint)] ${focus} ${column.align === "right" ? "flex-row-reverse" : ""}`}
                      >
                        {column.label}
                        <span className={sorted ? "" : "opacity-0"} style={{ color: accentColor }}>
                          <Icon d={sorted === "descending" ? DOWN : UP} className="size-4" />
                        </span>
                      </button>
                    ) : (
                      column.label
                    )}
                  </th>
                );
              })}
            </tr>
          </thead>
          <tbody>
            {shown.map((row, rowIndex) => (
              <tr
                key={`${start + rowIndex}-${row.cells[0]}`}
                className={`hover:bg-[var(--dt-tint)] [&:not(:last-child)>*]:border-b [&>*]:border-[var(--dt-border)] ${striped ? "even:bg-[var(--dt-tint)]" : ""}`}
              >
                {columns.map((column, index) => {
                  const classes = `${cell} whitespace-nowrap ${column.align === "right" ? "text-right tabular-nums" : "text-left"}`;
                  // The first cell names the row.
                  return index === 0 ? (
                    <th key={index} scope="row" className={`${classes} font-medium`}>
                      {row.cells[index] ?? ""}
                    </th>
                  ) : (
                    <td key={index} className={classes}>
                      {row.cells[index] ?? ""}
                    </td>
                  );
                })}
              </tr>
            ))}
            {shown.length === 0 && (
              <tr>
                <td colSpan={columns.length} className="px-4 py-10 text-center" style={{ color: mutedColor }}>
                  {emptyText}
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>

      <div className="flex min-h-14 items-center justify-between gap-3 border-t border-[var(--dt-border)] px-4 py-2" style={{ color: mutedColor }}>
        <p role="status" className="m-0 tabular-nums">
          {found.length === 0 ? "0 rows" : `${start + 1} to ${start + shown.length} of ${found.length}`}
        </p>
        {pages > 1 && (
          <div className="flex gap-1.5">
            <button type="button" aria-label="Previous page" aria-disabled={current === 0 || undefined} onClick={() => setPage(Math.max(0, current - 1))} className={pager}>
              <Icon d="m15 18-6-6 6-6" className="size-4" />
            </button>
            <button type="button" aria-label="Next page" aria-disabled={current === pages - 1 || undefined} onClick={() => setPage(Math.min(pages - 1, current + 1))} className={pager}>
              <Icon d="m9 18 6-6-6-6" className="size-4" />
            </button>
          </div>
        )}
      </div>
    </section>
  );
}
