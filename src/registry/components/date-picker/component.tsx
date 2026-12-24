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

import { Icon } from "../../shared/parts/icon";

export type DatePickerConfig = {
  label: string;
  placeholder: string;
  display: "field" | "calendar";
  locale: string;
  weekStart: "monday" | "sunday";
  disablePast: boolean;
  disableWeekends: boolean;
  surfaceColor: string;
  textColor: string;
  mutedColor: string;
  accentColor: string;
  onAccentColor: string;
  borderColor: string;
  borderRadius: number;
};

export const datePickerDefaults: DatePickerConfig = {
  // @pui-defaults-start
  label: "Start date",
  placeholder: "Choose a date",
  display: "field",
  locale: "en-US",
  weekStart: "monday",
  disablePast: false,
  disableWeekends: false,
  surfaceColor: "#FFFFFF",
  textColor: "#1C1917",
  mutedColor: "#78716C",
  accentColor: "#0F766E",
  onAccentColor: "#FFFFFF",
  borderColor: "#D6D3D1",
  borderRadius: 12,
  // @pui-defaults-end
};

type DatePickerProps = Partial<DatePickerConfig> &
  Omit<ComponentPropsWithoutRef<"div">, "onChange" | "defaultValue"> & {
    /** Dates are "YYYY-MM-DD" text, so a day never shifts with the time zone. */
    value?: string | null;
    defaultValue?: string | null;
    onChange?: (value: string) => void;
    min?: string;
    max?: string;
    /** Submits the date with a form, as YYYY-MM-DD. */
    name?: string;
  };

const CALENDAR = "M8 2v4M16 2v4M3 10h18M5 4h14a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V6a2 2 0 0 1 2-2";

// Days are handled as UTC midnights: no daylight saving, so adding a day is always one day.
const parse = (iso: string) => new Date(`${iso}T00:00:00Z`);
const toIso = (date: Date) => date.toISOString().slice(0, 10);
const addDays = (iso: string, days: number) => toIso(new Date(parse(iso).getTime() + days * 86_400_000));
/** The same day in another month, or that month's last day (31 January → 28 February). */
function addMonths(iso: string, months: number) {
  const date = parse(iso);
  const target = new Date(Date.UTC(date.getUTCFullYear(), date.getUTCMonth() + months, 1));
  const last = new Date(Date.UTC(target.getUTCFullYear(), target.getUTCMonth() + 1, 0)).getUTCDate();
  target.setUTCDate(Math.min(date.getUTCDate(), last));
  return toIso(target);
}
function today() {
  const now = new Date();
  return toIso(new Date(Date.UTC(now.getFullYear(), now.getMonth(), now.getDate())));
}
const format = (locale: string, iso: string, options: Intl.DateTimeFormatOptions) =>
  new Intl.DateTimeFormat(locale, { ...options, timeZone: "UTC" }).format(parse(iso));
const never = () => () => {};

/**
 * A date field with a calendar, or the calendar on its own. The grid takes
 * one Tab stop: arrow keys move by day and week, Page Up and Page Down by
 * month (with Shift, by year), Home and End to the ends of the week. Every
 * day is announced in full, like "Tuesday, March 3, 2026".
 */
export function DatePicker({
  label = datePickerDefaults.label,
  placeholder = datePickerDefaults.placeholder,
  display = datePickerDefaults.display,
  locale = datePickerDefaults.locale,
  weekStart = datePickerDefaults.weekStart,
  disablePast = datePickerDefaults.disablePast,
  disableWeekends = datePickerDefaults.disableWeekends,
  surfaceColor = datePickerDefaults.surfaceColor,
  textColor = datePickerDefaults.textColor,
  mutedColor = datePickerDefaults.mutedColor,
  accentColor = datePickerDefaults.accentColor,
  onAccentColor = datePickerDefaults.onAccentColor,
  borderColor = datePickerDefaults.borderColor,
  borderRadius = datePickerDefaults.borderRadius,
  value,
  defaultValue = null,
  onChange,
  min,
  max,
  name,
  className = "",
  style,
  ...props
}: DatePickerProps) {
  const id = useId();
  const rootRef = useRef<HTMLDivElement>(null);
  const triggerRef = useRef<HTMLButtonElement>(null);
  // Only the visitor's browser knows their date, so the server renders without one.
  const now = useSyncExternalStore(never, today, () => null);
  const [inner, setInner] = useState(defaultValue);
  const selected = value === undefined ? inner : value;
  const [open, setOpen] = useState(false);
  const [moved, setMoved] = useState<string | null>(null);

  const inline = display === "calendar";
  const cursor = moved ?? selected ?? now;

  useEffect(() => {
    if (!open) return;
    const onPointerDown = (event: PointerEvent) => {
      if (!rootRef.current?.contains(event.target as Node)) setOpen(false);
    };
    document.addEventListener("pointerdown", onPointerDown);
    return () => document.removeEventListener("pointerdown", onPointerDown);
  }, [open]);

  function blocked(iso: string) {
    const day = parse(iso).getUTCDay();
    return (
      (disableWeekends && (day === 0 || day === 6)) ||
      (disablePast && now !== null && iso < now) ||
      (min !== undefined && iso < min) ||
      (max !== undefined && iso > max)
    );
  }

  function pick(iso: string) {
    if (blocked(iso)) return;
    setInner(iso);
    setMoved(iso);
    onChange?.(iso);
    if (!inline) {
      setOpen(false);
      triggerRef.current?.focus();
    }
  }

  const calendar = cursor && (
    <Calendar
      id={id}
      cursor={cursor}
      selected={selected}
      now={now}
      locale={locale}
      weekStart={weekStart}
      isBlocked={blocked}
      focusOnMount={!inline}
      colors={{ muted: mutedColor, accent: accentColor, onAccent: onAccentColor }}
      dayRadius={Math.min(18, Math.max(0, borderRadius - 4))}
      onMove={setMoved}
      onPick={pick}
    />
  );
  const panel = { backgroundColor: surfaceColor, color: textColor, borderColor, borderRadius };

  return (
    <div
      {...props}
      ref={rootRef}
      role={inline ? "group" : undefined}
      aria-labelledby={inline ? `${id}-label` : undefined}
      className={`relative inline-block ${className}`}
      style={{ ...style, "--dp-accent": accentColor, "--dp-soft": `color-mix(in srgb, ${accentColor} 12%, transparent)` } as CSSProperties}
    >
      <span id={`${id}-label`} className="mb-1.5 block text-sm font-medium" style={{ color: mutedColor }}>
        {label}
      </span>
      {inline ? (
        // Holds its size until the browser's date is known.
        <div className="min-h-[19.5rem] min-w-[17.6rem] border p-3" style={panel}>
          {calendar}
        </div>
      ) : (
        <>
          <button
            ref={triggerRef}
            type="button"
            aria-haspopup="dialog"
            aria-expanded={open}
            aria-labelledby={`${id}-label ${id}-value`}
            onClick={() => {
              setMoved(null);
              setOpen(!open);
            }}
            className="flex h-11 min-w-64 cursor-pointer items-center justify-between gap-3 border px-3.5 text-sm focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--dp-accent)]"
            style={panel}
          >
            <span id={`${id}-value`} style={{ color: selected ? undefined : mutedColor }}>
              {selected ? format(locale, selected, { dateStyle: "medium" }) : placeholder}
            </span>
            <span style={{ color: mutedColor }}>
              <Icon d={CALENDAR} className="size-4" />
            </span>
          </button>
          {open && calendar && (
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
              className="absolute top-full left-0 z-50 mt-2 border p-3 shadow-xl"
              style={panel}
            >
              {calendar}
            </div>
          )}
        </>
      )}
      {name && <input type="hidden" name={name} value={selected ?? ""} />}
    </div>
  );
}

/** One month as a grid with a single Tab stop. `cursor` is the day the keyboard is on. */
function Calendar({
  id,
  cursor,
  selected,
  now,
  locale,
  weekStart,
  isBlocked,
  focusOnMount,
  colors,
  dayRadius,
  onMove,
  onPick,
}: {
  id: string;
  cursor: string;
  selected: string | null;
  now: string | null;
  locale: string;
  weekStart: "monday" | "sunday";
  isBlocked: (iso: string) => boolean;
  focusOnMount: boolean;
  colors: { muted: string; accent: string; onAccent: string };
  dayRadius: number;
  onMove: (iso: string) => void;
  onPick: (iso: string) => void;
}) {
  const gridRef = useRef<HTMLTableElement>(null);
  // Focus follows the cursor when a key or a chosen day moved it, not the month buttons.
  const takeFocus = useRef(focusOnMount);

  useEffect(() => {
    if (!takeFocus.current) return;
    takeFocus.current = false;
    gridRef.current?.querySelector<HTMLElement>('[tabindex="0"]')?.focus();
  }, [cursor]);

  const columnOf = (iso: string) => (parse(iso).getUTCDay() - (weekStart === "monday" ? 1 : 0) + 7) % 7;

  function onKeyDown(event: KeyboardEvent) {
    const next =
      event.key === "ArrowLeft" ? addDays(cursor, -1)
      : event.key === "ArrowRight" ? addDays(cursor, 1)
      : event.key === "ArrowUp" ? addDays(cursor, -7)
      : event.key === "ArrowDown" ? addDays(cursor, 7)
      : event.key === "PageUp" ? addMonths(cursor, event.shiftKey ? -12 : -1)
      : event.key === "PageDown" ? addMonths(cursor, event.shiftKey ? 12 : 1)
      : event.key === "Home" ? addDays(cursor, -columnOf(cursor))
      : event.key === "End" ? addDays(cursor, 6 - columnOf(cursor))
      : null;
    if (!next) return;
    event.preventDefault();
    if (next === cursor) return;
    takeFocus.current = true;
    onMove(next);
  }

  const first = `${cursor.slice(0, 8)}01`;
  const start = addDays(first, -columnOf(first));
  // Six weeks always, so the calendar never changes height.
  const weeks = Array.from({ length: 6 }, (_, week) => Array.from({ length: 7 }, (_, day) => addDays(start, week * 7 + day)));
  const arrow =
    "grid size-9 cursor-pointer place-items-center rounded-lg hover:bg-[var(--dp-soft)] focus-visible:outline-2 focus-visible:outline-[var(--dp-accent)]";

  return (
    <>
      <div className="mb-2 flex items-center justify-between">
        <button type="button" aria-label="Previous month" onClick={() => onMove(addMonths(cursor, -1))} className={arrow}>
          <Icon d="m15 18-6-6 6-6" className="size-4" />
        </button>
        <p id={`${id}-month`} aria-live="polite" className="m-0 text-sm font-semibold">
          {format(locale, cursor, { month: "long", year: "numeric" })}
        </p>
        <button type="button" aria-label="Next month" onClick={() => onMove(addMonths(cursor, 1))} className={arrow}>
          <Icon d="m9 18 6-6-6-6" className="size-4" />
        </button>
      </div>
      <table ref={gridRef} role="grid" aria-labelledby={`${id}-month`} onKeyDown={onKeyDown} className="border-collapse">
        <thead>
          <tr>
            {weeks[0].map((day) => (
              <th key={day} scope="col" abbr={format(locale, day, { weekday: "long" })} className="size-9 p-0 text-xs font-medium" style={{ color: colors.muted }}>
                {format(locale, day, { weekday: "short" }).slice(0, 2)}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {weeks.map((week) => (
            <tr key={week[0]}>
              {week.map((day) => {
                const chosen = day === selected;
                const isToday = day === now;
                return (
                  <td key={day} role="gridcell" aria-selected={chosen} className="p-0">
                    <button
                      type="button"
                      tabIndex={day === cursor ? 0 : -1}
                      aria-label={format(locale, day, { dateStyle: "full" })}
                      aria-current={isToday ? "date" : undefined}
                      aria-disabled={isBlocked(day) || undefined}
                      onClick={() => {
                        if (isBlocked(day)) return;
                        // A day of the next month turns the page; keep focus on it.
                        takeFocus.current = day !== cursor;
                        onPick(day);
                      }}
                      className="grid size-9 cursor-pointer place-items-center text-sm tabular-nums hover:bg-[var(--dp-soft)] focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-[var(--dp-accent)] aria-disabled:cursor-not-allowed aria-disabled:line-through aria-disabled:opacity-50 aria-disabled:hover:bg-transparent"
                      style={{
                        borderRadius: dayRadius,
                        color: chosen ? colors.onAccent : day.slice(0, 7) === cursor.slice(0, 7) ? undefined : colors.muted,
                        backgroundColor: chosen ? colors.accent : undefined,
                        fontWeight: isToday || chosen ? 700 : undefined,
                        boxShadow: isToday && !chosen ? `inset 0 0 0 1px ${colors.accent}` : undefined,
                      }}
                    >
                      {parse(day).getUTCDate()}
                    </button>
                  </td>
                );
              })}
            </tr>
          ))}
        </tbody>
      </table>
    </>
  );
}
