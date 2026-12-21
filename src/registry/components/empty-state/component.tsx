import type { HTMLAttributes } from "react";

import { Icon } from "../../shared/parts/icon";
import { safeHref } from "../../shared/parts/safe-href";

export type EmptyStateConfig = {
  icon: string;
  title: string;
  description: string;
  actionLabel: string;
  actionHref: string;
  secondaryLabel: string;
  secondaryHref: string;
  headingLevel: "h2" | "h3";
  variant: "dashed" | "plain";
  backgroundColor: string;
  textColor: string;
  mutedColor: string;
  accentColor: string;
  accentTextColor: string;
  borderColor: string;
  borderRadius: number;
};

export const emptyStateDefaults: EmptyStateConfig = {
  // @pui-defaults-start
  icon: "M22 12L16 12L14 15L10 15L8 12L2 12M5.45 5.11 2 12v6a2 2 0 0 0 2 2h16a2 2 0 0 0 2-2v-6l-3.45-6.89A2 2 0 0 0 16.76 4H7.24a2 2 0 0 0-1.79 1.11",
  title: "No messages yet",
  description:
    "Messages people send you will show up here.",
  actionLabel: "Write a message",
  actionHref: "#compose",
  secondaryLabel: "How messages work",
  secondaryHref: "#help",
  headingLevel: "h2",
  variant: "dashed",
  backgroundColor: "#FFFFFF",
  textColor: "#1C1917",
  mutedColor: "#57534E",
  accentColor: "#6D28D9",
  accentTextColor: "#FFFFFF",
  borderColor: "#A8A29E",
  borderRadius: 16,
  // @pui-defaults-end
};

type EmptyStateProps = Partial<EmptyStateConfig> &
  HTMLAttributes<HTMLDivElement>;

/**
 * What to show when there's nothing yet: an icon, what's missing, and what
 * to do next. The heading level is yours to pick so it fits your page's
 * outline. Actions are links; swap them for buttons if they don't navigate.
 */
export function EmptyState({
  icon = emptyStateDefaults.icon,
  title = emptyStateDefaults.title,
  description = emptyStateDefaults.description,
  actionLabel = emptyStateDefaults.actionLabel,
  actionHref = emptyStateDefaults.actionHref,
  secondaryLabel = emptyStateDefaults.secondaryLabel,
  secondaryHref = emptyStateDefaults.secondaryHref,
  headingLevel = emptyStateDefaults.headingLevel,
  variant = emptyStateDefaults.variant,
  backgroundColor = emptyStateDefaults.backgroundColor,
  textColor = emptyStateDefaults.textColor,
  mutedColor = emptyStateDefaults.mutedColor,
  accentColor = emptyStateDefaults.accentColor,
  accentTextColor = emptyStateDefaults.accentTextColor,
  borderColor = emptyStateDefaults.borderColor,
  borderRadius = emptyStateDefaults.borderRadius,
  className = "",
  style,
  ...props
}: EmptyStateProps) {
  const Heading = headingLevel;
  const focus = "focus-visible:outline-2 focus-visible:outline-offset-2";

  return (
    <div
      {...props}
      className={`flex w-full max-w-md flex-col items-center px-6 py-10 text-center ${variant === "dashed" ? "border-2 border-dashed" : ""} ${className}`}
      style={{
        backgroundColor,
        color: textColor,
        borderColor,
        borderRadius,
        ...style,
      }}
    >
      <span
        aria-hidden="true"
        className="grid size-14 place-items-center rounded-full"
        style={{
          color: accentColor,
          backgroundColor: `color-mix(in srgb, ${accentColor} 12%, ${backgroundColor})`,
        }}
      >
        <Icon d={icon} className="size-7" strokeWidth={1.75} />
      </span>
      <Heading className="mt-5 text-lg font-semibold tracking-tight">
        {title}
      </Heading>
      {description && (
        <p
          className="mt-2 max-w-sm text-sm leading-relaxed"
          style={{ color: mutedColor }}
        >
          {description}
        </p>
      )}
      {(actionLabel || secondaryLabel) && (
        <div className="mt-6 flex flex-wrap items-center justify-center gap-x-5 gap-y-3">
          {actionLabel && (
            <a
              href={safeHref(actionHref)}
              className={`inline-flex items-center gap-2 px-4 py-2.5 text-sm font-semibold transition-opacity hover:opacity-90 ${focus}`}
              style={{
                backgroundColor: accentColor,
                color: accentTextColor,
                borderRadius: Math.min(borderRadius, 12),
                outlineColor: accentColor,
              }}
            >
              <svg
                viewBox="0 0 24 24"
                aria-hidden="true"
                className="size-4"
                fill="none"
                stroke="currentColor"
                strokeWidth="2.25"
                strokeLinecap="round"
              >
                <path d="M5 12h14M12 5v14" />
              </svg>
              {actionLabel}
            </a>
          )}
          {secondaryLabel && (
            <a
              href={safeHref(secondaryHref)}
              className={`rounded text-sm font-semibold underline underline-offset-4 hover:no-underline ${focus}`}
              style={{ color: accentColor, outlineColor: accentColor }}
            >
              {secondaryLabel}
            </a>
          )}
        </div>
      )}
    </div>
  );
}
