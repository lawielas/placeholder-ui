"use client";

import { useId, useState, type HTMLAttributes, type KeyboardEvent, type PointerEvent } from "react";

export type SparklineConfig = {
  label: string;
  data: string;
  width: number;
  height: number;
  area: boolean;
  showValue: boolean;
  showChange: boolean;
  upIsGood: boolean;
  prefix: string;
  suffix: string;
  compact: boolean;
  lineColor: string;
  textColor: string;
  mutedColor: string;
  goodColor: string;
  badColor: string;
  surfaceColor: string;
};

export const sparklineDefaults: SparklineConfig = {
  // @pui-defaults-start
  label: "Revenue, last 12 weeks",
  data: "42, 45, 43, 48, 52, 50, 55, 58, 54, 61, 66, 71",
  width: 140,
  height: 36,
  area: true,
  showValue: true,
  showChange: true,
  upIsGood: true,
  prefix: "$",
  suffix: "K",
  compact: false,
  lineColor: "#257DE0",
  textColor: "#191919",
  mutedColor: "#666666",
  goodColor: "#047857",
  badColor: "#B91C1C",
  surfaceColor: "#FFFFFF",
  // @pui-defaults-end
};

type SparklineProps = Partial<SparklineConfig> &
  HTMLAttributes<HTMLDivElement> & {
    /** Your numbers, instead of the `data` text. */
    values?: number[];
  };

function formatValue(value: number, prefix: string, suffix: string, compact: boolean) {
  const units: [number, string][] = [[1e9, "B"], [1e6, "M"], [1e3, "K"]];
  const unit = compact ? units.find(([size]) => Math.abs(value) >= size) : undefined;
  const number = unit
    ? `${Number((value / unit[0]).toFixed(1))}${unit[1]}`
    : value.toLocaleString("en-US", { maximumFractionDigits: 2 });
  return `${prefix}${number}${suffix}`;
}

/**
 * A word-sized trend line for tables, lists and cards: a 2px line with an
 * optional fading area, the latest value, and the change since the first
 * point (an arrow and a sign, so direction never relies on color). Hover
 * or focus it to read points; arrow keys step through them, read aloud.
 */
export function Sparkline({
  label = sparklineDefaults.label,
  data = sparklineDefaults.data,
  width = sparklineDefaults.width,
  height = sparklineDefaults.height,
  area = sparklineDefaults.area,
  showValue = sparklineDefaults.showValue,
  showChange = sparklineDefaults.showChange,
  upIsGood = sparklineDefaults.upIsGood,
  prefix = sparklineDefaults.prefix,
  suffix = sparklineDefaults.suffix,
  compact = sparklineDefaults.compact,
  lineColor = sparklineDefaults.lineColor,
  textColor = sparklineDefaults.textColor,
  mutedColor = sparklineDefaults.mutedColor,
  goodColor = sparklineDefaults.goodColor,
  badColor = sparklineDefaults.badColor,
  surfaceColor = sparklineDefaults.surfaceColor,
  values: valuesProp,
  className = "",
  style,
  ...props
}: SparklineProps) {
  const id = useId();
  const gradientId = `spark${id.replace(/[^a-zA-Z0-9_-]/g, "")}`;
  const values = valuesProp ?? data.split(",").map((part) => Number(part.trim())).filter(Number.isFinite);
  const [active, setActive] = useState<number | null>(null);
  const format = (value: number) => formatValue(value, prefix, suffix, compact);

  const pad = 4;
  const min = Math.min(...values);
  const max = Math.max(...values);
  const range = max - min || 1;
  const x = (index: number) => pad + (values.length > 1 ? (index / (values.length - 1)) * (width - pad * 2) : (width - pad * 2) / 2);
  const y = (value: number) => pad + (1 - (value - min) / range) * (height - pad * 2);
  const points = values.map((value, index) => `${x(index)},${y(value)}`);
  const line = points.length ? `M${points.join("L")}` : "";

  const first = values[0] ?? 0;
  const last = values[values.length - 1] ?? 0;
  const change = first ? ((last - first) / Math.abs(first)) * 100 : 0;
  const direction = change > 0 ? "up" : change < 0 ? "down" : "flat";
  const good = direction === "flat" ? null : (direction === "up") === upIsGood;
  const changeText = `${change > 0 ? "+" : change < 0 ? "−" : ""}${Math.abs(change).toFixed(1)}%`;
  const summary = values.length
    ? `${label}: from ${format(first)} to ${format(last)}, ${direction === "flat" ? "no change" : `${direction} ${Math.abs(change).toFixed(1)}%`}. Low ${format(min)}, high ${format(max)}.`
    : `${label}: no data.`;

  function nearest(event: PointerEvent<SVGRectElement>) {
    const rect = event.currentTarget.getBoundingClientRect();
    const ratio = (event.clientX - rect.left) / rect.width;
    setActive(Math.min(values.length - 1, Math.max(0, Math.round(ratio * (values.length - 1)))));
  }

  function onKeyDown(event: KeyboardEvent<HTMLDivElement>) {
    if (values.length === 0) return;
    const lastIndex = values.length - 1;
    const current = active ?? lastIndex;
    const next =
      event.key === "ArrowRight" ? Math.min(lastIndex, current + 1)
      : event.key === "ArrowLeft" ? Math.max(0, current - 1)
      : event.key === "Home" ? 0
      : event.key === "End" ? lastIndex
      : null;
    if (event.key === "Escape") setActive(null);
    if (next === null) return;
    event.preventDefault();
    setActive(next);
  }

  const shown = active ?? values.length - 1;

  return (
    <div {...props} className={`inline-flex items-center gap-3 ${className}`} style={{ color: textColor, ...style }}>
      <div
        tabIndex={0}
        role="img"
        aria-label={summary}
        onKeyDown={onKeyDown}
        onBlur={() => setActive(null)}
        className="relative shrink-0 rounded focus-visible:outline-2 focus-visible:outline-offset-2"
        style={{ width, height, outlineColor: lineColor }}
      >
        <svg width={width} height={height} viewBox={`0 0 ${width} ${height}`} aria-hidden="true" className="block overflow-visible">
          {area && values.length > 1 && (
            <>
              <defs>
                <linearGradient id={gradientId} x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0" stopColor={lineColor} stopOpacity={0.2} />
                  <stop offset="1" stopColor={lineColor} stopOpacity={0} />
                </linearGradient>
              </defs>
              <path d={`${line}L${x(values.length - 1)},${height}L${x(0)},${height}Z`} fill={`url(#${gradientId})`} />
            </>
          )}
          <path d={line} fill="none" stroke={lineColor} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
          {values.length > 0 && (
            <circle cx={x(shown)} cy={y(values[shown])} r="4" fill={lineColor} stroke={surfaceColor} strokeWidth="2" />
          )}
          {active !== null && <line x1={x(active)} x2={x(active)} y1={0} y2={height} stroke={mutedColor} strokeWidth="1" opacity="0.5" />}
          <rect x="0" y="0" width={width} height={height} fill="transparent" onPointerMove={nearest} onPointerLeave={() => setActive(null)} />
        </svg>
        {active !== null && (
          <span
            aria-hidden="true"
            className="pointer-events-none absolute -top-1.5 z-10 -translate-x-1/2 -translate-y-full rounded-md border px-1.5 py-0.5 text-xs font-semibold whitespace-nowrap tabular-nums shadow"
            style={{ left: x(active), backgroundColor: surfaceColor, borderColor: `color-mix(in srgb, ${textColor} 12%, transparent)` }}
          >
            {format(values[active])}
          </span>
        )}
      </div>

      {(showValue || showChange) && values.length > 0 && (
        <div aria-hidden="true" className="flex flex-col leading-tight">
          {showValue && <span className="text-base font-semibold">{format(last)}</span>}
          {showChange && (
            <span className="inline-flex items-center gap-0.5 text-xs font-semibold" style={{ color: good === null ? mutedColor : good ? goodColor : badColor }}>
              <svg viewBox="0 0 12 12" width="10" height="10" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
                {direction === "up" ? <path d="M6 10V2M2.5 5.5 6 2l3.5 3.5" /> : direction === "down" ? <path d="M6 2v8M2.5 6.5 6 10l3.5-3.5" /> : <path d="M2 6h8" />}
              </svg>
              {changeText}
            </span>
          )}
        </div>
      )}
      <p aria-live="polite" className="sr-only">
        {active !== null ? `Point ${active + 1} of ${values.length}: ${format(values[active])}` : ""}
      </p>
    </div>
  );
}
