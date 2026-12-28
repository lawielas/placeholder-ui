import type { ComponentPropsWithoutRef } from "react";

import { formatNumber } from "../../shared/parts/chart";
import { safeHref } from "../../shared/parts/safe-href";

export type RankedRow = { label: string; value: number; href: string };

export type RankedBarsConfig = {
  title: string;
  data: RankedRow[];
  sort: "highest" | "as listed";
  highlight: "first" | "all";
  showShare: boolean;
  prefix: string;
  suffix: string;
  compact: boolean;
  animate: boolean;
  barHeight: number;
  surfaceColor: string;
  textColor: string;
  mutedColor: string;
  accentColor: string;
  trackColor: string;
  borderRadius: number;
};

export const rankedBarsDefaults: RankedBarsConfig = {
  // @pui-defaults-start
  title: "Top pages this week",
  data: [
    { label: "/pricing", value: 18420, href: "" },
    { label: "/docs/getting-started", value: 12960, href: "" },
    { label: "/blog/choosing-a-gray", value: 9310, href: "" },
    { label: "/changelog", value: 4875, href: "" },
    { label: "/careers", value: 1240, href: "" },
  ],
  sort: "highest",
  highlight: "all",
  showShare: true,
  prefix: "",
  suffix: "",
  compact: false,
  animate: true,
  barHeight: 10,
  surfaceColor: "#FFFFFF",
  textColor: "#1C1917",
  mutedColor: "#57534E",
  accentColor: "#0F766E",
  trackColor: "#E7E5E4",
  borderRadius: 16,
  // @pui-defaults-end
};

type RankedBarsProps = Partial<RankedBarsConfig> & ComponentPropsWithoutRef<"figure">;

/**
 * Horizontal bars for comparing named things: long labels fit, and the order
 * is the message. Every value is text in an ordered list, so there's nothing
 * to hover for and no script to load.
 */
export function RankedBars({
  title = rankedBarsDefaults.title,
  data = rankedBarsDefaults.data,
  sort = rankedBarsDefaults.sort,
  highlight = rankedBarsDefaults.highlight,
  showShare = rankedBarsDefaults.showShare,
  prefix = rankedBarsDefaults.prefix,
  suffix = rankedBarsDefaults.suffix,
  compact = rankedBarsDefaults.compact,
  animate = rankedBarsDefaults.animate,
  barHeight = rankedBarsDefaults.barHeight,
  surfaceColor = rankedBarsDefaults.surfaceColor,
  textColor = rankedBarsDefaults.textColor,
  mutedColor = rankedBarsDefaults.mutedColor,
  accentColor = rankedBarsDefaults.accentColor,
  trackColor = rankedBarsDefaults.trackColor,
  borderRadius = rankedBarsDefaults.borderRadius,
  className = "",
  style,
  ...props
}: RankedBarsProps) {
  const rows = data.map((row) => ({ ...row, value: Number.isFinite(row.value) ? Math.max(0, row.value) : 0 }));
  if (sort === "highest") rows.sort((a, b) => b.value - a.value);
  const max = Math.max(...rows.map((row) => row.value), 0);
  const total = rows.reduce((sum, row) => sum + row.value, 0);

  return (
    <figure
      {...props}
      className={`@container m-0 w-full max-w-xl p-5 ${className}`}
      style={{ backgroundColor: surfaceColor, color: textColor, borderRadius, ...style }}
    >
      <figcaption className="mb-5 flex items-baseline justify-between gap-4">
        <span className="font-semibold">{title}</span>
        <span className="text-sm tabular-nums" style={{ color: mutedColor }}>
          {formatNumber(total, { prefix, suffix, compact })} total
        </span>
      </figcaption>
      <ol className="flex flex-col gap-4">
        {rows.map((row, index) => (
          <li key={`${row.label}-${index}`}>
            <div className="mb-1.5 flex items-baseline justify-between gap-4 text-sm">
              {row.href ? (
                <a
                  href={safeHref(row.href)}
                  className="min-w-0 truncate rounded-sm font-medium underline-offset-4 hover:underline focus-visible:outline-2 focus-visible:outline-offset-2"
                  style={{ outlineColor: accentColor }}
                >
                  {row.label}
                </a>
              ) : (
                <span className="min-w-0 truncate font-medium">{row.label}</span>
              )}
              <span className="flex shrink-0 gap-2 tabular-nums">
                <span className="font-semibold">{formatNumber(row.value, { prefix, suffix, compact })}</span>
                {showShare && (
                  <span className="min-w-9 text-right" style={{ color: mutedColor }}>
                    {total ? Math.round((row.value / total) * 100) : 0}%
                  </span>
                )}
              </span>
            </div>
            <div aria-hidden="true" className="overflow-hidden rounded-full" style={{ height: barHeight, backgroundColor: trackColor }}>
              <div
                className={`h-full rounded-full ${animate ? "origin-left transition-transform duration-700 ease-out motion-reduce:transition-none starting:scale-x-0" : ""}`}
                style={{
                  width: `${max ? (row.value / max) * 100 : 0}%`,
                  backgroundColor:
                    highlight === "all" || index === 0 ? accentColor : `color-mix(in srgb, ${accentColor} 45%, ${trackColor})`,
                  transitionDelay: animate ? `${index * 60}ms` : undefined,
                }}
              />
            </div>
          </li>
        ))}
      </ol>
    </figure>
  );
}
