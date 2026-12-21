"use client";

import { useEffect, useId, useRef, useState, type HTMLAttributes, type KeyboardEvent } from "react";

export type BarChartConfig = {
  title: string;
  data: { label: string; values: number[] }[];
  seriesNames: string[];
  mode: "grouped" | "stacked";
  valueLabels: "none" | "highest";
  prefix: string;
  suffix: string;
  compact: boolean;
  animate: boolean;
  height: number;
  series1Color: string;
  series2Color: string;
  series3Color: string;
  textColor: string;
  mutedColor: string;
  gridColor: string;
  surfaceColor: string;
};

export const barChartDefaults: BarChartConfig = {
  // @pui-defaults-start
  title: "Revenue by month",
  data: [
    { label: "Jan", values: [4200, 2600] },
    { label: "Feb", values: [5100, 2900] },
    { label: "Mar", values: [4800, 3100] },
    { label: "Apr", values: [6200, 3400] },
    { label: "May", values: [7400, 3900] },
    { label: "Jun", values: [6900, 4100] },
  ],
  seriesNames: ["Revenue", "Costs"],
  mode: "grouped",
  valueLabels: "highest",
  prefix: "$",
  suffix: "",
  compact: true,
  animate: true,
  height: 300,
  series1Color: "#257DE0",
  series2Color: "#F47230",
  series3Color: "#00B894",
  textColor: "#191919",
  mutedColor: "#666666",
  gridColor: "#E8E8E8",
  surfaceColor: "#FFFFFF",
  // @pui-defaults-end
};

type BarChartProps = Partial<BarChartConfig> &
  HTMLAttributes<HTMLElement> & {
    /** Your data, instead of the `data` text: { label, values: [series1, series2, …] }. */
    rows?: { label: string; values: number[] }[];
  };

type Row = { label: string; values: number[] };

/** "Jan, 4200, 2600" lines become rows; values below zero count as zero. */
/** Rows with a label, each with one value per series (a missing value counts as 0). */
function parseRows(source: Row[], seriesCount: number): Row[] {
  return source
    .filter((row) => row.label.trim())
    .map((row) => ({
      label: row.label.trim(),
      values: Array.from({ length: seriesCount }, (_, index) => {
        const value = row.values[index];
        return Number.isFinite(value) ? Math.max(0, value) : 0;
      }),
    }));
}

/** 1,234 or, compact, 1.2K / 3.4M (written out, so server and browser match). */
function formatValue(value: number, prefix: string, suffix: string, compact: boolean) {
  const units: [number, string][] = [[1e9, "B"], [1e6, "M"], [1e3, "K"]];
  const unit = compact ? units.find(([size]) => Math.abs(value) >= size) : undefined;
  const number = unit
    ? `${Number((value / unit[0]).toFixed(1))}${unit[1]}`
    : value.toLocaleString("en-US", { maximumFractionDigits: 2 });
  return `${prefix}${number}${suffix}`;
}

/** Round axis steps (1, 2, 2.5, 5 × 10ⁿ) and the ticks from 0 to just above max. */
function niceTicks(max: number, count = 4) {
  if (max <= 0) return [0, 1];
  const raw = max / count;
  const power = 10 ** Math.floor(Math.log10(raw));
  const step = [1, 2, 2.5, 5, 10].map((factor) => factor * power).find((candidate) => candidate >= raw)!;
  const top = Math.ceil(max / step) * step;
  return Array.from({ length: Math.round(top / step) + 1 }, (_, index) => index * step);
}

/** A bar with 4px rounded corners at the data end and a square baseline. */
function barPath(x: number, y: number, width: number, height: number, round: boolean) {
  if (height <= 0) return "";
  const r = round ? Math.min(4, width / 2, height) : 0;
  if (r === 0) return `M${x},${y + height}V${y}H${x + width}V${y + height}Z`;
  return `M${x},${y + height}V${y + r}Q${x},${y} ${x + r},${y}H${x + width - r}Q${x + width},${y} ${x + width},${y + r}V${y + height}Z`;
}

const REDUCED_MOTION = "(prefers-reduced-motion: reduce)";

/**
 * A column chart: one to three series, grouped or stacked. Thin bars (at
 * most 24px) with rounded data ends and 2px gaps, a recessive grid, a legend
 * for two or more series, and the highest value labeled. Hover or focus a
 * month for every series' value. Keyboard: focus the chart, then arrow keys
 * (Home/End) move between months and each is read aloud. "Show data" opens
 * a table with every value. Bars grow in unless reduced motion is on.
 */
export function BarChart({
  title = barChartDefaults.title,
  data = barChartDefaults.data,
  seriesNames = barChartDefaults.seriesNames,
  mode = barChartDefaults.mode,
  valueLabels = barChartDefaults.valueLabels,
  prefix = barChartDefaults.prefix,
  suffix = barChartDefaults.suffix,
  compact = barChartDefaults.compact,
  animate = barChartDefaults.animate,
  height = barChartDefaults.height,
  series1Color = barChartDefaults.series1Color,
  series2Color = barChartDefaults.series2Color,
  series3Color = barChartDefaults.series3Color,
  textColor = barChartDefaults.textColor,
  mutedColor = barChartDefaults.mutedColor,
  gridColor = barChartDefaults.gridColor,
  surfaceColor = barChartDefaults.surfaceColor,
  rows: rowsProp,
  className = "",
  style,
  ...props
}: BarChartProps) {
  const id = useId();
  const rows = rowsProp ?? parseRows(data, Math.min(3, Math.max(1, seriesNames.length)));
  const seriesCount = Math.min(3, Math.max(1, ...rows.map((row) => row.values.length)));
  const colors = [series1Color, series2Color, series3Color].slice(0, seriesCount);
  const names = Array.from({ length: seriesCount }, (_, index) => seriesNames[index]?.trim() || `Series ${index + 1}`);
  const format = (value: number) => formatValue(value, prefix, suffix, compact);

  const containerRef = useRef<HTMLDivElement>(null);
  const svgRef = useRef<SVGSVGElement>(null);
  const [width, setWidth] = useState(560);
  const [active, setActive] = useState<number | null>(null);

  // Draw at the real width, so text stays crisp at any size.
  useEffect(() => {
    const element = containerRef.current;
    if (!element || typeof ResizeObserver === "undefined") return;
    const observer = new ResizeObserver(([entry]) => setWidth(Math.max(240, Math.round(entry.contentRect.width))));
    observer.observe(element);
    return () => observer.disconnect();
  }, []);

  // Bars grow from the baseline, one month after another.
  useEffect(() => {
    const svg = svgRef.current;
    if (!animate || !svg || window.matchMedia?.(REDUCED_MOTION).matches) return;
    const columns = [...svg.querySelectorAll<SVGGElement>("[data-column]")];
    const animations = columns.flatMap((column, index) =>
      typeof column.animate === "function"
        ? [column.animate([{ transform: "scaleY(0)" }, { transform: "scaleY(1)" }], { duration: 700, delay: index * 60, easing: "cubic-bezier(0.22, 1, 0.36, 1)", fill: "backwards" })]
        : [],
    );
    return () => animations.forEach((animation) => animation.cancel());
  }, [animate, data, mode, rowsProp]);

  const totals = rows.map((row) => row.values.slice(0, seriesCount).reduce((sum, value) => sum + value, 0));
  const max = mode === "stacked" ? Math.max(0, ...totals) : Math.max(0, ...rows.flatMap((row) => row.values.slice(0, seriesCount)));
  const ticks = niceTicks(max);
  const top = ticks[ticks.length - 1];

  const margin = { top: 20, right: 8, bottom: 28, left: Math.max(...ticks.map((tick) => format(tick).length)) * 7 + 14 };
  const plotWidth = width - margin.left - margin.right;
  const plotHeight = height - margin.top - margin.bottom;
  const band = rows.length ? plotWidth / rows.length : plotWidth;
  const y = (value: number) => margin.top + plotHeight - (value / top) * plotHeight;
  const gap = 2;
  const barWidth = Math.min(24, mode === "stacked" ? band * 0.6 : (band * 0.72 - gap * (seriesCount - 1)) / seriesCount);
  const groupWidth = mode === "stacked" ? barWidth : barWidth * seriesCount + gap * (seriesCount - 1);

  // The single highest bar (or stack) gets a value label.
  let highest = { row: -1, series: -1, value: -1 };
  rows.forEach((row, rowIndex) => {
    if (mode === "stacked") {
      if (totals[rowIndex] > highest.value) highest = { row: rowIndex, series: -1, value: totals[rowIndex] };
    } else {
      row.values.slice(0, seriesCount).forEach((value, series) => {
        if (value > highest.value) highest = { row: rowIndex, series, value };
      });
    }
  });

  const describe = (index: number) => {
    const row = rows[index];
    const parts = names.map((name, series) => `${seriesCount > 1 ? `${name} ` : ""}${format(row.values[series] ?? 0)}`);
    return `${row.label}: ${parts.join(", ")}${mode === "stacked" && seriesCount > 1 ? `, total ${format(totals[index])}` : ""}`;
  };
  const summary =
    rows.length === 0
      ? `${title}. No data.`
      : `${title}. ${rows.length} ${rows.length === 1 ? "bar group" : "bar groups"}, ${rows[0].label} to ${rows[rows.length - 1].label}${
          seriesCount > 1 ? `, comparing ${names.join(" and ")}` : ""
        }. Highest: ${rows[highest.row]?.label}${highest.series >= 0 && seriesCount > 1 ? ` ${names[highest.series]}` : ""} at ${format(highest.value)}.`;

  function onKeyDown(event: KeyboardEvent<HTMLDivElement>) {
    if (rows.length === 0) return;
    const last = rows.length - 1;
    const current = active ?? -1;
    const next =
      event.key === "ArrowRight" || event.key === "ArrowDown" ? Math.min(last, current + 1)
      : event.key === "ArrowLeft" || event.key === "ArrowUp" ? Math.max(0, current - 1)
      : event.key === "Home" ? 0
      : event.key === "End" ? last
      : null;
    if (event.key === "Escape") setActive(null);
    if (next === null) return;
    event.preventDefault();
    setActive(next);
  }

  const activeRow = active !== null ? rows[active] : undefined;
  const tooltipX = active !== null ? margin.left + band * active + band / 2 : 0;

  return (
    <figure {...props} className={`m-0 w-full max-w-2xl ${className}`} style={{ color: textColor, ...style }}>
      <figcaption className="mb-3 flex flex-wrap items-baseline justify-between gap-x-4 gap-y-2">
        <span className="text-base font-semibold">{title}</span>
        {seriesCount > 1 && (
          <span aria-hidden="true" className="flex flex-wrap gap-x-4 gap-y-1 text-xs" style={{ color: mutedColor }}>
            {names.map((name, series) => (
              <span key={series} className="inline-flex items-center gap-1.5">
                <span className="size-2.5 rounded-[3px]" style={{ backgroundColor: colors[series] }} />
                {name}
              </span>
            ))}
          </span>
        )}
      </figcaption>

      <div
        ref={containerRef}
        tabIndex={0}
        role="group"
        aria-roledescription="chart"
        aria-label={`${title}. Use the arrow keys to read each bar group.`}
        aria-describedby={`${id}-summary`}
        onKeyDown={onKeyDown}
        onFocus={() => setActive((current) => current ?? (rows.length ? 0 : null))}
        onBlur={() => setActive(null)}
        onPointerLeave={() => setActive(null)}
        className="relative rounded-lg focus-visible:outline-2 focus-visible:outline-offset-4"
        style={{ outlineColor: series1Color }}
      >
        <p id={`${id}-summary`} className="sr-only">
          {summary}
        </p>
        <svg ref={svgRef} width={width} height={height} viewBox={`0 0 ${width} ${height}`} aria-hidden="true" className="block max-w-full overflow-visible">
          {ticks.map((tick) => (
            <g key={tick}>
              <line x1={margin.left} x2={width - margin.right} y1={y(tick)} y2={y(tick)} stroke={gridColor} strokeWidth="1" shapeRendering="crispEdges" />
              <text x={margin.left - 8} y={y(tick)} dy="0.32em" textAnchor="end" fontSize="11" fill={mutedColor} style={{ fontVariantNumeric: "tabular-nums" }}>
                {format(tick)}
              </text>
            </g>
          ))}

          {rows.map((row, rowIndex) => {
            const left = margin.left + band * rowIndex + (band - groupWidth) / 2;
            const dim = active !== null && active !== rowIndex;
            let stackTop = 0;
            const values = row.values.slice(0, seriesCount);
            const lastNonZero = values.reduce((found, value, index) => (value > 0 ? index : found), -1);
            return (
              <g key={rowIndex}>
                <g data-column="" style={{ transformBox: "fill-box", transformOrigin: "bottom", opacity: dim ? 0.45 : 1, transition: "opacity 150ms" }}>
                  {values.map((value, series) => {
                    if (mode === "stacked") {
                      const yTop = y(stackTop + value);
                      // A 2px gap in the surface color between segments: every
                      // segment below the top one gives up 2px at its top.
                      const shrink = series < lastNonZero ? gap : 0;
                      const path = barPath(left, yTop + shrink, barWidth, y(stackTop) - yTop - shrink, series === lastNonZero);
                      stackTop += value;
                      return <path key={series} d={path} fill={colors[series]} />;
                    }
                    const x = left + series * (barWidth + gap);
                    return <path key={series} d={barPath(x, y(value), barWidth, y(0) - y(value), true)} fill={colors[series]} />;
                  })}
                </g>
                {valueLabels === "highest" && highest.row === rowIndex && (
                  <text
                    x={mode === "stacked" || highest.series < 0 ? left + barWidth / 2 : left + highest.series * (barWidth + gap) + barWidth / 2}
                    y={y(highest.value) - 6}
                    textAnchor="middle"
                    fontSize="11"
                    fontWeight="600"
                    fill={textColor}
                  >
                    {format(highest.value)}
                  </text>
                )}
                <text x={margin.left + band * rowIndex + band / 2} y={height - 8} textAnchor="middle" fontSize="11" fill={mutedColor}>
                  {row.label}
                </text>
                {/* Hit target: the whole band, bigger than the bars. */}
                <rect
                  x={margin.left + band * rowIndex}
                  y={margin.top}
                  width={band}
                  height={plotHeight}
                  fill="transparent"
                  onPointerEnter={() => setActive(rowIndex)}
                />
              </g>
            );
          })}
          <line x1={margin.left} x2={width - margin.right} y1={y(0)} y2={y(0)} stroke={mutedColor} strokeWidth="1" shapeRendering="crispEdges" />
        </svg>

        {activeRow && (
          <div
            aria-hidden="true"
            className="pointer-events-none absolute z-10 min-w-28 -translate-x-1/2 rounded-lg border px-3 py-2 text-xs shadow-lg"
            style={{
              left: Math.min(Math.max(tooltipX, 70), width - 70),
              top: Math.max(0, y(mode === "stacked" ? totals[active!] : Math.max(...activeRow.values.slice(0, seriesCount))) - 12),
              translate: "0 -100%",
              backgroundColor: surfaceColor,
              borderColor: gridColor,
              color: textColor,
            }}
          >
            <div className="mb-1" style={{ color: mutedColor }}>
              {activeRow.label}
            </div>
            {names.map((name, series) => (
              <div key={series} className="flex items-center justify-between gap-3">
                <span className="inline-flex items-center gap-1.5" style={{ color: mutedColor }}>
                  <span className="h-0.5 w-3 rounded-full" style={{ backgroundColor: colors[series] }} />
                  {name}
                </span>
                <strong className="font-semibold tabular-nums">{format(activeRow.values[series] ?? 0)}</strong>
              </div>
            ))}
          </div>
        )}
        <p aria-live="polite" className="sr-only">
          {active !== null && rows[active] ? describe(active) : ""}
        </p>
      </div>

      <details className="mt-3 text-sm">
        <summary className="cursor-pointer select-none" style={{ color: mutedColor }}>
          Show data
        </summary>
        <table className="mt-2 w-full border-collapse text-left text-sm">
          <caption className="sr-only">{title}</caption>
          <thead>
            <tr style={{ color: mutedColor }}>
              <th scope="col" className="py-1 pr-4 font-medium">
                Label
              </th>
              {names.map((name) => (
                <th key={name} scope="col" className="py-1 pr-4 text-right font-medium">
                  {name}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {rows.map((row, rowIndex) => (
              <tr key={rowIndex} className="border-t" style={{ borderColor: gridColor }}>
                <th scope="row" className="py-1 pr-4 font-normal">
                  {row.label}
                </th>
                {names.map((name, series) => (
                  <td key={name} className="py-1 pr-4 text-right tabular-nums">
                    {format(row.values[series] ?? 0)}
                  </td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      </details>
    </figure>
  );
}
