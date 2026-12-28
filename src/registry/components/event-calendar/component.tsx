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

export type CalendarEvent = { title: string; date: string; time: string; color: string };

export type EventCalendarConfig = {
  startDate: string;
  events: CalendarEvent[];
  weekStart: "monday" | "sunday";
  emptyText: string;
  surfaceColor: string;
  textColor: string;
  mutedColor: string;
  accentColor: string;
  onAccentColor: string;
  borderColor: string;
  borderRadius: number;
};

export const eventCalendarDefaults: EventCalendarConfig = {
  // @pui-defaults-start
  startDate: "2026-03-10",
  events: [
    { title: "Design review", date: "2026-03-03", time: "10:00", color: "#7C3AED" },
    { title: "Usability tests", date: "2026-03-10", time: "13:00", color: "#0D9488" },
    { title: "Team lunch", date: "2026-03-10", time: "12:00", color: "#D97706" },
    { title: "Release 2.4", date: "2026-03-18", time: "", color: "#DC2626" },
    { title: "Planning", date: "2026-03-23", time: "09:30", color: "#7C3AED" },
    { title: "Offsite", date: "2026-03-26", time: "", color: "#0D9488" },
  ],
  weekStart: "monday",
  emptyText: "Nothing planned.",
  surfaceColor: "#FFFFFF",
  textColor: "#1C1917",
  mutedColor: "#57534E",
  accentColor: "#6D28D9",
  onAccentColor: "#FFFFFF",
  borderColor: "#D6D3D1",
  borderRadius: 16,
  // @pui-defaults-end
};

type EventCalendarProps = Partial<EventCalendarConfig> &
  ComponentPropsWithoutRef<"section"> & {
    onDaySelect?: (date: string) => void;
  };

const never = () => () => {};

/**
 * A month of events. Wide, their names are in the grid; narrow, days show
 * dots. Either way the chosen day's events are listed below, so nothing is
 * cut off or color-only. Arrow keys move by day and week, Page Up and Page
 * Down by month.
 */
export function EventCalendar({
  startDate = eventCalendarDefaults.startDate,
  events = eventCalendarDefaults.events,
  weekStart = eventCalendarDefaults.weekStart,
  emptyText = eventCalendarDefaults.emptyText,
  surfaceColor = eventCalendarDefaults.surfaceColor,
  textColor = eventCalendarDefaults.textColor,
  mutedColor = eventCalendarDefaults.mutedColor,
  accentColor = eventCalendarDefaults.accentColor,
  onAccentColor = eventCalendarDefaults.onAccentColor,
  borderColor = eventCalendarDefaults.borderColor,
  borderRadius = eventCalendarDefaults.borderRadius,
  onDaySelect,
  className = "",
  style,
  ...props
}: EventCalendarProps) {
  const id = useId();
  const gridRef = useRef<HTMLTableElement>(null);
  const takeFocus = useRef(false);
  // Only the visitor's browser knows their date.
  const now = useSyncExternalStore(never, todayIso, () => null);
  const [moved, setMoved] = useState<string | null>(null);
  const day = moved ?? startDate;
  const weeks = monthGrid(day, weekStart);
  const on = (iso: string) => events.filter((event) => event.date === iso).sort((a, b) => a.time.localeCompare(b.time));
  const list = on(day);

  // Follow a new start date from outside.
  const [given, setGiven] = useState(startDate);
  if (startDate !== given) {
    setGiven(startDate);
    setMoved(null);
  }

  useEffect(() => {
    if (!takeFocus.current) return;
    takeFocus.current = false;
    gridRef.current?.querySelector<HTMLElement>('[tabindex="0"]')?.focus();
  }, [day]);

  function go(iso: string, focus = false) {
    takeFocus.current = focus && iso !== day;
    setMoved(iso);
    onDaySelect?.(iso);
  }

  function onKeyDown(event: KeyboardEvent) {
    const column = weeks.find((week) => week.includes(day))!.indexOf(day);
    const next =
      event.key === "ArrowLeft"
        ? addDays(day, -1)
        : event.key === "ArrowRight"
          ? addDays(day, 1)
          : event.key === "ArrowUp"
            ? addDays(day, -7)
            : event.key === "ArrowDown"
              ? addDays(day, 7)
              : event.key === "PageUp"
                ? addMonths(day, -1)
                : event.key === "PageDown"
                  ? addMonths(day, 1)
                  : event.key === "Home"
                    ? addDays(day, -column)
                    : event.key === "End"
                      ? addDays(day, 6 - column)
                      : null;
    if (!next) return;
    event.preventDefault();
    go(next, true);
  }

  const nav =
    "grid size-10 cursor-pointer place-items-center rounded-lg hover:bg-[var(--ec-soft)] focus-visible:outline-2 focus-visible:outline-[var(--ec-accent)]";

  return (
    <section
      {...props}
      aria-labelledby={`${id}-month`}
      className={`@container w-full max-w-4xl overflow-hidden border ${className}`}
      style={
        {
          backgroundColor: surfaceColor,
          color: textColor,
          borderColor,
          borderRadius,
          "--ec-accent": accentColor,
          "--ec-soft": `color-mix(in srgb, ${accentColor} 10%, ${surfaceColor})`,
          ...style,
        } as CSSProperties
      }
    >
      <div className="flex items-center gap-1 p-3">
        <p id={`${id}-month`} aria-live="polite" className="mr-auto pl-1 text-lg font-semibold">
          {formatDay(day, { month: "long", year: "numeric" })}
        </p>
        {now && (
          <button
            type="button"
            onClick={() => go(now)}
            className="h-10 cursor-pointer rounded-lg px-3 text-sm font-medium hover:bg-[var(--ec-soft)] focus-visible:outline-2 focus-visible:outline-[var(--ec-accent)]"
          >
            Today
          </button>
        )}
        <button type="button" aria-label="Previous month" onClick={() => go(addMonths(day, -1))} className={nav}>
          <Icon d="m15 18-6-6 6-6" className="size-5" />
        </button>
        <button type="button" aria-label="Next month" onClick={() => go(addMonths(day, 1))} className={nav}>
          <Icon d="m9 18 6-6-6-6" className="size-5" />
        </button>
      </div>
      <table ref={gridRef} role="grid" aria-labelledby={`${id}-month`} onKeyDown={onKeyDown} className="w-full table-fixed border-collapse">
        <thead>
          <tr>
            {weeks[0].map((iso) => (
              <th
                key={iso}
                scope="col"
                abbr={formatDay(iso, { weekday: "long" })}
                className="py-2 text-xs font-medium"
                style={{ color: mutedColor }}
              >
                {formatDay(iso, { weekday: "short" })}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {weeks.map((week) => (
            <tr key={week[0]}>
              {week.map((iso) => {
                const items = on(iso);
                const chosen = iso === day;
                const outside = iso.slice(0, 7) !== day.slice(0, 7);
                return (
                  <td
                    key={iso}
                    role="gridcell"
                    aria-selected={chosen}
                    className="border-t border-l p-0 align-top first:border-l-0"
                    style={{ borderColor }}
                  >
                    <button
                      type="button"
                      tabIndex={chosen ? 0 : -1}
                      aria-label={`${formatDay(iso, { dateStyle: "full" })}, ${items.length === 0 ? "no events" : items.length === 1 ? "1 event" : `${items.length} events`}`}
                      aria-current={iso === now ? "date" : undefined}
                      onClick={() => go(iso, true)}
                      className="flex h-14 w-full cursor-pointer flex-col items-center gap-1 overflow-hidden p-1 text-left hover:bg-[var(--ec-soft)] focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-[var(--ec-accent)] @2xl:h-24 @2xl:items-stretch @2xl:p-1.5"
                      style={{ backgroundColor: chosen ? "var(--ec-soft)" : undefined }}
                    >
                      <span
                        className="grid size-6 shrink-0 place-items-center rounded-full text-xs font-medium tabular-nums"
                        style={{
                          backgroundColor: iso === now ? accentColor : undefined,
                          color: iso === now ? onAccentColor : outside ? mutedColor : undefined,
                          fontWeight: chosen ? 700 : undefined,
                        }}
                      >
                        {Number(iso.slice(8))}
                      </span>
                      <span className="flex gap-1 @2xl:hidden">
                        {items.slice(0, 3).map((item, index) => (
                          <span key={index} className="size-1.5 rounded-full" style={{ backgroundColor: item.color }} />
                        ))}
                      </span>
                      <span className="hidden flex-col gap-0.5 @2xl:flex">
                        {items.slice(0, 2).map((item, index) => (
                          <span key={index} className="truncate border-l-3 pl-1.5 text-xs" style={{ borderColor: item.color }}>
                            {item.title}
                          </span>
                        ))}
                        {items.length > 2 && (
                          <span className="pl-1.5 text-xs" style={{ color: mutedColor }}>
                            {items.length - 2} more
                          </span>
                        )}
                      </span>
                    </button>
                  </td>
                );
              })}
            </tr>
          ))}
        </tbody>
      </table>
      <div className="border-t p-4" style={{ borderColor }}>
        <p id={`${id}-day`} className="mb-2 text-sm font-semibold">
          {formatDay(day, { weekday: "long", month: "long", day: "numeric" })}
        </p>
        {list.length === 0 ? (
          <p className="text-sm" style={{ color: mutedColor }}>
            {emptyText}
          </p>
        ) : (
          <ul aria-labelledby={`${id}-day`} className="flex flex-col gap-2 text-sm">
            {list.map((item, index) => (
              <li key={index} className="flex items-center gap-3">
                <span aria-hidden="true" className="h-5 w-1 rounded-full" style={{ backgroundColor: item.color }} />
                <span className="w-14 shrink-0 tabular-nums" style={{ color: mutedColor }}>
                  {item.time || "All day"}
                </span>
                <span className="font-medium">{item.title}</span>
              </li>
            ))}
          </ul>
        )}
      </div>
    </section>
  );
}
