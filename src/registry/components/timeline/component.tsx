import type { HTMLAttributes } from "react";

import { Icon } from "../../shared/parts/icon";

export type TimelineEvent = {
  icon: string;
  title: string;
  time: string;
  description: string;
};

export type TimelineConfig = {
  label: string;
  events: TimelineEvent[];
  highlightLatest: boolean;
  backgroundColor: string;
  textColor: string;
  mutedColor: string;
  accentColor: string;
  lineColor: string;
};

export const timelineDefaults: TimelineConfig = {
  // @pui-defaults-start
  label: "Project activity",
  events: [
    {
      icon: "M12 15v5s3.03-.55 4-2c1.08-1.62 0-5 0-5M4.5 16.5c-1.5 1.26-2 5-2 5s3.74-.5 5-2c.71-.84.7-2.13-.09-2.91a2.18 2.18 0 0 0-2.91-.09M9 12a22 22 0 0 1 2-3.95A12.88 12.88 0 0 1 22 2c0 2.72-.78 7.5-6 11a22.4 22.4 0 0 1-4 2zM9 12H4s.55-3.03 2-4c1.62-1.08 5 .05 5 .05",
      title: "Version 2.0 released",
      time: "Today, 9:40",
      description: "Sign-up, logo upload and a new icon picker.",
    },
    {
      icon: "M2 12a10 10 0 1 0 20 0a10 10 0 1 0 -20 0ZM16 9l-5.5 5.5L8 12",
      title: "Accessibility review passed",
      time: "Yesterday",
      description: "No serious issues in Chrome, Firefox or Safari.",
    },
    {
      icon: "M16 18l6-6-6-6M8 6l-6 6 6 6",
      title: "Pull request merged",
      time: "Mar 3",
      description: "Shared parts are now inlined into copied code.",
    },
  ],
  highlightLatest: true,
  backgroundColor: "#FFFFFF",
  textColor: "#1C1917",
  mutedColor: "#57534E",
  accentColor: "#6D28D9",
  lineColor: "#D6D3D1",
  // @pui-defaults-end
};

type TimelineProps = Partial<TimelineConfig> & HTMLAttributes<HTMLOListElement>;

/**
 * Events in order, newest first, on an ordered list named by its label, so
 * screen readers announce "list, 4 items" and each event's position. Icons
 * are decorative; the title says what happened.
 */
export function Timeline({
  label = timelineDefaults.label,
  events = timelineDefaults.events,
  highlightLatest = timelineDefaults.highlightLatest,
  backgroundColor = timelineDefaults.backgroundColor,
  textColor = timelineDefaults.textColor,
  mutedColor = timelineDefaults.mutedColor,
  accentColor = timelineDefaults.accentColor,
  lineColor = timelineDefaults.lineColor,
  className = "",
  style,
  ...props
}: TimelineProps) {
  return (
    <ol
      {...props}
      aria-label={label}
      className={`w-full max-w-md ${className}`}
      style={{ backgroundColor, color: textColor, ...style }}
    >
      {events.map((event, index) => {
        const latest = highlightLatest && index === 0;
        const last = index === events.length - 1;
        return (
          <li key={`${event.title}-${index}`} className="relative flex gap-4">
            {/* The line runs from below this dot to the next one. */}
            {!last && (
              <span
                aria-hidden="true"
                className="absolute top-10 bottom-0 left-[1.1875rem] w-0.5 rounded-full"
                style={{ backgroundColor: lineColor }}
              />
            )}
            <span
              aria-hidden="true"
              className="relative grid size-10 shrink-0 place-items-center rounded-full border-2"
              style={
                latest
                  ? {
                      backgroundColor: accentColor,
                      borderColor: accentColor,
                      color: backgroundColor,
                    }
                  : {
                      backgroundColor,
                      borderColor: lineColor,
                      color: accentColor,
                    }
              }
            >
              <Icon d={event.icon} className="size-[1.125rem]" />
            </span>
            <div className={`min-w-0 pt-2 ${last ? "" : "pb-7"}`}>
              <p className="flex flex-wrap items-baseline gap-x-2 font-semibold leading-snug">
                {latest && <span className="sr-only">Latest:</span>}{" "}
                {event.title}
                {event.time && (
                  <span
                    className="text-sm font-normal"
                    style={{ color: mutedColor }}
                  >
                    <span className="sr-only">, </span>
                    {event.time}
                  </span>
                )}
              </p>
              {event.description && (
                <p
                  className="mt-1 text-sm leading-relaxed"
                  style={{ color: mutedColor }}
                >
                  {event.description}
                </p>
              )}
            </div>
          </li>
        );
      })}
    </ol>
  );
}
