"use client";

import {
  useEffect,
  useId,
  useRef,
  useState,
  useSyncExternalStore,
  type ComponentPropsWithoutRef,
  type CSSProperties,
  type KeyboardEvent,
} from "react";

import { addDays, addMonths, formatDay, monthGrid, todayIso } from "../../shared/parts/dates";
import { Icon } from "../../shared/parts/icon";

export type QuickRange = { label: string; days: number };
/** Both ends are "YYYY-MM-DD" and included. */
export type DateRange = { start: string; end: string };

export type DateRangePickerConfig = {
  label: string;
  placeholder: string;
  quickRanges: QuickRange[];
  weekStart: "monday" | "sunday";
  disablePast: boolean;
  surfaceColor: string;
  textColor: string;
  mutedColor: string;
  accentColor: string;
  onAccentColor: string;
  borderColor: string;
  borderRadius: number;
};

export const dateRangePickerDefaults: DateRangePickerConfig = {
  // @pui-defaults-start
  label: "Report period",
  placeholder: "Choose dates",
  quickRanges: [
    { label: "Last 7 days", days: 7 },
    { label: "Last 30 days", days: 30 },
    { label: "Last 90 days", days: 90 },
  ],
  weekStart: "monday",
  disablePast: false,
  surfaceColor: "#FFFFFF",
  textColor: "#1C1917",
  mutedColor: "#57534E",
  accentColor: "#0F766E",
  onAccentColor: "#FFFFFF",
  borderColor: "#D6D3D1",
  borderRadius: 12,
  // @pui-defaults-end
};

type DateRangePickerProps = Partial<DateRangePickerConfig> &
  Omit<ComponentPropsWithoutRef<"div">, "onChange" | "defaultValue"> & {
    /** The chosen range, to control it yourself. */
    value?: DateRange | null;
    defaultValue?: DateRange | null;
    onChange?: (range: DateRange) => void;
    /** Submits with a form as `${name}-start` and `${name}-end`. */
    name?: string;
  };

const never = () => () => {};
const long = (iso: string) => formatDay(iso, { dateStyle: "full" });

/**
 * A field that opens a calendar for a first and a last day. Choose them in
 * either order; the days between fill in as you go. Keyboard: arrow keys
 * move by day and week, Page Up and Page Down by month, Enter chooses,
 * Escape closes.
 */
export function DateRangePicker({
  label = dateRangePickerDefaults.label,
  placeholder = dateRangePickerDefaults.placeholder,
  quickRanges = dateRangePickerDefaults.quickRanges,
  weekStart = dateRangePickerDefaults.weekStart,
  disablePast = dateRangePickerDefaults.disablePast,
  surfaceColor = dateRangePickerDefaults.surfaceColor,
  textColor = dateRangePickerDefaults.textColor,
  mutedColor = dateRangePickerDefaults.mutedColor,
  accentColor = dateRangePickerDefaults.accentColor,
  onAccentColor = dateRangePickerDefaults.onAccentColor,
  borderColor = dateRangePickerDefaults.borderColor,
  borderRadius = dateRangePickerDefaults.borderRadius,
  value,
  defaultValue = null,
  onChange,
  name,
  className = "",
  style,
  ...props
}: DateRangePickerProps) {
  const id = useId();
  const rootRef = useRef<HTMLDivElement>(null);
  const triggerRef = useRef<HTMLButtonElement>(null);
  const gridRef = useRef<HTMLTableElement>(null);
  const takeFocus = useRef(false);
  // Only the visitor's browser knows their date, so the server renders without one.
  const now = useSyncExternalStore(never, todayIso, () => null);
  const [inner, setInner] = useState<DateRange | null>(defaultValue);
  const range = value === undefined ? inner : value;
  const [open, setOpen] = useState(false);
  /** The first day, while the second is still to come. */
  const [anchor, setAnchor] = useState<string | null>(null);
  const [moved, setMoved] = useState<string | null>(null);
  const cursor = moved ?? range?.start ?? now;

  useEffect(() => {
    if (!open) return;
    const onPointerDown = (event: PointerEvent) => {
      if (!rootRef.current?.contains(event.target as Node)) setOpen(false);
    };
    document.addEventListener("pointerdown", onPointerDown);
    return () => document.removeEventListener("pointerdown", onPointerDown);
  }, [open]);

  // Focus follows the day the keyboard is on, not the month buttons.
  useEffect(() => {
    if (!open || !takeFocus.current) return;
    takeFocus.current = false;
    gridRef.current?.querySelector<HTMLElement>('[tabindex="0"]')?.focus();
  }, [open, cursor]);

  const blocked = (iso: string) => disablePast && now !== null && iso < now;
  const order = (a: string, b: string): DateRange => (a <= b ? { start: a, end: b } : { start: b, end: a });
  const shown = anchor && cursor ? order(anchor, cursor) : anchor ? { start: anchor, end: anchor } : range;
  const text = (item: DateRange) => `${formatDay(item.start)} to ${formatDay(item.end)}`;

  function finish(next: DateRange) {
    setInner(next);
    setAnchor(null);
    setMoved(null);
    setOpen(false);
    onChange?.(next);
    triggerRef.current?.focus();
  }

  function pick(iso: string) {
    if (blocked(iso)) return;
    if (anchor) return finish(order(anchor, iso));
    // A day of the next month turns the page; keep focus on it.
    takeFocus.current = iso !== cursor;
    setAnchor(iso);
    setMoved(iso);
  }

  function onKeyDown(event: KeyboardEvent) {
    if (!cursor) return;
    const column = monthGrid(cursor, weekStart)
      .find((week) => week.includes(cursor))!
      .indexOf(cursor);
    const next =
      event.key === "ArrowLeft"
        ? addDays(cursor, -1)
        : event.key === "ArrowRight"
          ? addDays(cursor, 1)
          : event.key === "ArrowUp"
            ? addDays(cursor, -7)
            : event.key === "ArrowDown"
              ? addDays(cursor, 7)
              : event.key === "PageUp"
                ? addMonths(cursor, event.shiftKey ? -12 : -1)
                : event.key === "PageDown"
                  ? addMonths(cursor, event.shiftKey ? 12 : 1)
                  : event.key === "Home"
                    ? addDays(cursor, -column)
                    : event.key === "End"
                      ? addDays(cursor, 6 - column)
                      : null;
    if (!next) return;
    event.preventDefault();
    if (next === cursor) return;
    takeFocus.current = true;
    setMoved(next);
  }

  const panel = { backgroundColor: surfaceColor, color: textColor, borderColor, borderRadius };
  const arrow =
    "grid size-9 cursor-pointer place-items-center rounded-lg hover:bg-[var(--dr-soft)] focus-visible:outline-2 focus-visible:outline-[var(--dr-accent)]";
  const round = Math.min(18, Math.max(0, borderRadius - 4));

  return (
    <div
      {...props}
      ref={rootRef}
      className={`relative inline-block ${className}`}
      style={
        { "--dr-accent": accentColor, "--dr-soft": `color-mix(in srgb, ${accentColor} 14%, ${surfaceColor})`, ...style } as CSSProperties
      }
    >
      <span id={`${id}-label`} className="mb-1.5 block text-sm font-medium" style={{ color: mutedColor }}>
        {label}
      </span>
      <button
        ref={triggerRef}
        type="button"
        aria-haspopup="dialog"
        aria-expanded={open}
        aria-labelledby={`${id}-label ${id}-value`}
        onClick={() => {
          setAnchor(null);
          setMoved(null);
          takeFocus.current = !open;
          setOpen(!open);
        }}
        className="flex h-11 min-w-72 cursor-pointer items-center justify-between gap-3 border px-3.5 text-sm focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--dr-accent)]"
        style={panel}
      >
        <span id={`${id}-value`} style={{ color: range ? undefined : mutedColor }}>
          {range ? text(range) : placeholder}
        </span>
        <span style={{ color: mutedColor }}>
          <Icon d="M8 2v4M16 2v4M3 10h18M5 4h14a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V6a2 2 0 0 1 2-2" className="size-4" />
        </span>
      </button>

      {open && cursor && (
        <div
          role="dialog"
          aria-labelledby={`${id}-label`}
          onKeyDown={(event) => {
            if (event.key !== "Escape") return;
            event.stopPropagation();
            setOpen(false);
            triggerRef.current?.focus();
          }}
          onBlur={(event) => {
            const next = event.relatedTarget as Node | null;
            if (next && !rootRef.current?.contains(next)) setOpen(false);
          }}
          className="absolute top-full left-0 z-50 mt-2 w-[17.75rem] border p-3 shadow-xl"
          style={panel}
        >
          {quickRanges.length > 0 && now && (
            <div role="group" aria-label="Quick ranges" className="mb-3 flex flex-wrap gap-1.5 border-b pb-3" style={{ borderColor }}>
              {quickRanges.map((quick, index) => (
                <button
                  key={`${quick.label}-${index}`}
                  type="button"
                  onClick={() => finish({ start: addDays(now, 1 - quick.days), end: now })}
                  className="min-h-7 cursor-pointer border px-2 text-xs font-medium hover:bg-[var(--dr-soft)] focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-[var(--dr-accent)]"
                  style={{ borderColor, borderRadius: Math.min(borderRadius, 8) }}
                >
                  {quick.label}
                </button>
              ))}
            </div>
          )}
          <div className="mb-2 flex items-center justify-between">
            <button type="button" aria-label="Previous month" onClick={() => setMoved(addMonths(cursor, -1))} className={arrow}>
              <Icon d="m15 18-6-6 6-6" className="size-4" />
            </button>
            <p id={`${id}-month`} aria-live="polite" className="text-sm font-semibold">
              {formatDay(cursor, { month: "long", year: "numeric" })}
            </p>
            <button type="button" aria-label="Next month" onClick={() => setMoved(addMonths(cursor, 1))} className={arrow}>
              <Icon d="m9 18 6-6-6-6" className="size-4" />
            </button>
          </div>
          <table
            ref={gridRef}
            role="grid"
            aria-multiselectable="true"
            aria-labelledby={`${id}-month`}
            onKeyDown={onKeyDown}
            className="border-collapse"
          >
            <thead>
              <tr>
                {monthGrid(cursor, weekStart)[0].map((day) => (
                  <th
                    key={day}
                    scope="col"
                    abbr={formatDay(day, { weekday: "long" })}
                    className="size-9 p-0 text-xs font-medium"
                    style={{ color: mutedColor }}
                  >
                    {formatDay(day, { weekday: "short" }).slice(0, 2)}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {monthGrid(cursor, weekStart).map((week) => (
                <tr key={week[0]}>
                  {week.map((day) => {
                    const inside = shown !== null && day >= shown.start && day <= shown.end;
                    const isStart = inside && day === shown!.start;
                    const isEnd = inside && day === shown!.end;
                    const edge = isStart || isEnd;
                    return (
                      <td
                        key={day}
                        role="gridcell"
                        aria-selected={inside}
                        className="p-0"
                        style={{
                          backgroundColor: inside ? "var(--dr-soft)" : undefined,
                          borderRadius: `${isStart ? round : 0}px ${isEnd ? round : 0}px ${isEnd ? round : 0}px ${isStart ? round : 0}px`,
                        }}
                      >
                        <button
                          type="button"
                          tabIndex={day === cursor ? 0 : -1}
                          aria-label={`${long(day)}${isStart ? ", first day" : ""}${isEnd && !isStart ? ", last day" : ""}`}
                          aria-current={day === now ? "date" : undefined}
                          aria-disabled={blocked(day) || undefined}
                          onClick={() => pick(day)}
                          // Preview the range up to the day being pointed at, within this month's page.
                          onPointerEnter={() => anchor && day.slice(0, 7) === cursor.slice(0, 7) && setMoved(day)}
                          className="grid size-9 cursor-pointer place-items-center text-sm tabular-nums hover:ring-1 hover:ring-[var(--dr-accent)] hover:ring-inset focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-[var(--dr-accent)] aria-disabled:cursor-not-allowed aria-disabled:line-through aria-disabled:opacity-50"
                          style={{
                            borderRadius: round,
                            color: edge ? onAccentColor : inside || day.slice(0, 7) === cursor.slice(0, 7) ? undefined : mutedColor,
                            backgroundColor: edge ? accentColor : undefined,
                            fontWeight: edge || day === now ? 700 : undefined,
                          }}
                        >
                          {Number(day.slice(8))}
                        </button>
                      </td>
                    );
                  })}
                </tr>
              ))}
            </tbody>
          </table>
          <p role="status" className="mt-2 min-h-5 text-xs" style={{ color: mutedColor }}>
            {anchor ? `${formatDay(anchor)} to … Now choose the other end.` : "Choose the first day."}
          </p>
        </div>
      )}
      {name && (
        <>
          <input type="hidden" name={`${name}-start`} value={range?.start ?? ""} />
          <input type="hidden" name={`${name}-end`} value={range?.end ?? ""} />
        </>
      )}
    </div>
  );
}
