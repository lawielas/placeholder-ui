"use client";

import { useEffect, useId, useRef, useState, type HTMLAttributes, type KeyboardEvent, type PointerEvent } from "react";

export type LineChartConfig = {
  title: string;
  data: { label: string; values: number[] }[];
  seriesNames: string[];
  variant: "line" | "area";
  curve: "smooth" | "straight";
  showDots: boolean;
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

export const lineChartDefaults: LineChartConfig = {
  // @pui-defaults-start
  title: "Weekly visitors",
  data: [
    { label: "W1", values: [1200, 980] },
    { label: "W2", values: [1480, 1050] },
    { label: "W3", values: [1390, 1120] },
    { label: "W4", values: [1720, 1180] },
    { label: "W5", values: [2050, 1260] },
    { label: "W6", values: [1940, 1310] },
    { label: "W7", values: [2380, 1400] },
    { label: "W8", values: [2710, 1470] },
    { label: "W9", values: [2620, 1520] },
    { label: "W10", values: [3050, 1610] },
  ],
  seriesNames: ["This year", "Last year"],
  variant: "area",
  curve: "smooth",
  showDots: false,
  prefix: "",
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

type LineChartProps = Partial<LineChartConfig> &
  HTMLAttributes<HTMLElement> & {
    /** Your data, instead of the `data` text: { label, values: [series1, series2, …] }. */
    rows?: { label: string; values: number[] }[];
  };

type Row = { label: string; values: number[] };
type Point = [number, number];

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

function formatValue(value: number, prefix: string, suffix: string, compact: boolean) {
  const units: [number, string][] = [[1e9, "B"], [1e6, "M"], [1e3, "K"]];
  const unit = compact ? units.find(([size]) => Math.abs(value) >= size) : undefined;
  const number = unit
    ? `${Number((value / unit[0]).toFixed(1))}${unit[1]}`
    : value.toLocaleString("en-US", { maximumFractionDigits: 2 });
  return `${prefix}${number}${suffix}`;
}

function niceTicks(max: number, count = 4) {
  if (max <= 0) return [0, 1];
  const raw = max / count;
  const power = 10 ** Math.floor(Math.log10(raw));
  const step = [1, 2, 2.5, 5, 10].map((factor) => factor * power).find((candidate) => candidate >= raw)!;
  const top = Math.ceil(max / step) * step;
  return Array.from({ length: Math.round(top / step) + 1 }, (_, index) => index * step);
}

/** A smooth curve through the points that never overshoots them (monotone cubic). */
function curvePath(points: Point[], smooth: boolean) {
  if (points.length === 0) return "";
  if (!smooth || points.length < 3) return points.map(([x, y], index) => `${index ? "L" : "M"}${x},${y}`).join("");
  const n = points.length;
  const slopes = points.slice(0, -1).map(([x, y], index) => (points[index + 1][1] - y) / (points[index + 1][0] - x));
  const tangents = points.map((_, index) =>
    index === 0 ? slopes[0] : index === n - 1 ? slopes[n - 2] : slopes[index - 1] * slopes[index] <= 0 ? 0 : (slopes[index - 1] + slopes[index]) / 2,
  );
  for (let index = 0; index < n - 1; index++) {
    if (slopes[index] === 0) {
      tangents[index] = tangents[index + 1] = 0;
      continue;
    }
    const a = tangents[index] / slopes[index];
    const b = tangents[index + 1] / slopes[index];
    const h = a * a + b * b;
    if (h > 9) {
      const scale = 3 / Math.sqrt(h);
      tangents[index] = scale * a * slopes[index];
      tangents[index + 1] = scale * b * slopes[index];
    }
  }
  let path = `M${points[0][0]},${points[0][1]}`;
  for (let index = 0; index < n - 1; index++) {
    const [x0, y0] = points[index];
    const [x1, y1] = points[index + 1];
    const third = (x1 - x0) / 3;
    path += `C${x0 + third},${y0 + tangents[index] * third} ${x1 - third},${y1 - tangents[index + 1] * third} ${x1},${y1}`;
  }
  return path;
}

const REDUCED_MOTION = "(prefers-reduced-motion: reduce)";

/**
 * A line or area chart for one to three series. 2px lines (smooth without
 * overshooting, or straight), a 10% area wash, end dots ringed in the
 * surface color, and a crosshair that snaps to the nearest point with a
 * tooltip listing every series. Keyboard: focus the chart, then arrow keys
 * (Home/End) move the crosshair and each point is read aloud. "Show data"
 * opens a table with every value. Lines draw in unless reduced motion is on.
 */
export function LineChart({
  title = lineChartDefaults.title,
  data = lineChartDefaults.data,
  seriesNames = lineChartDefaults.seriesNames,
  variant = lineChartDefaults.variant,
  curve = lineChartDefaults.curve,
  showDots = lineChartDefaults.showDots,
  prefix = lineChartDefaults.prefix,
  suffix = lineChartDefaults.suffix,
  compact = lineChartDefaults.compact,
  animate = lineChartDefaults.animate,
  height = lineChartDefaults.height,
  series1Color = lineChartDefaults.series1Color,
  series2Color = lineChartDefaults.series2Color,
  series3Color = lineChartDefaults.series3Color,
  textColor = lineChartDefaults.textColor,
  mutedColor = lineChartDefaults.mutedColor,
  gridColor = lineChartDefaults.gridColor,
  surfaceColor = lineChartDefaults.surfaceColor,
  rows: rowsProp,
  className = "",
  style,
  ...props
}: LineChartProps) {
  const id = useId();
  // useId can contain characters that url(#…) references don't accept.
  const svgId = `chart${id.replace(/[^a-zA-Z0-9_-]/g, "")}`;
  const rows = rowsProp ?? parseRows(data, Math.min(3, Math.max(1, seriesNames.length)));
  const seriesCount = Math.min(3, Math.max(1, ...rows.map((row) => row.values.length)));
  const colors = [series1Color, series2Color, series3Color].slice(0, seriesCount);
  const names = Array.from({ length: seriesCount }, (_, index) => seriesNames[index]?.trim() || `Series ${index + 1}`);
  const format = (value: number) => formatValue(value, prefix, suffix, compact);

  const containerRef = useRef<HTMLDivElement>(null);
  const svgRef = useRef<SVGSVGElement>(null);
  const [width, setWidth] = useState(560);
  const [active, setActive] = useState<number | null>(null);

  useEffect(() => {
    const element = containerRef.current;
    if (!element || typeof ResizeObserver === "undefined") return;
    const observer = new ResizeObserver(([entry]) => setWidth(Math.max(240, Math.round(entry.contentRect.width))));
    observer.observe(element);
    return () => observer.disconnect();
  }, []);

  // Lines draw themselves in; areas and end dots fade up after.
  useEffect(() => {
    const svg = svgRef.current;
    if (!animate || !svg || window.matchMedia?.(REDUCED_MOTION).matches) return;
    const animations: Animation[] = [];
    svg.querySelectorAll<SVGPathElement>("[data-line]").forEach((line, index) => {
      if (typeof line.animate !== "function") return;
      animations.push(line.animate([{ strokeDashoffset: 1 }, { strokeDashoffset: 0 }], { duration: 1100, delay: index * 150, easing: "cubic-bezier(0.33, 1, 0.68, 1)", fill: "backwards" }));
    });
    svg.querySelectorAll<SVGElement>("[data-fade]").forEach((element) => {
      if (typeof element.animate !== "function") return;
      animations.push(element.animate([{ opacity: 0 }, { opacity: 1 }], { duration: 500, delay: 700, easing: "ease-out", fill: "backwards" }));
    });
    return () => animations.forEach((animation) => animation.cancel());
  }, [animate, data, rowsProp, variant, curve]);

  const max = Math.max(0, ...rows.flatMap((row) => row.values.slice(0, seriesCount)));
  const ticks = niceTicks(max);
  const top = ticks[ticks.length - 1];
  const margin = { top: 16, right: 14, bottom: 28, left: Math.max(...ticks.map((tick) => format(tick).length)) * 7 + 14 };
  const plotWidth = width - margin.left - margin.right;
  const plotHeight = height - margin.top - margin.bottom;
  const step = rows.length > 1 ? plotWidth / (rows.length - 1) : 0;
  const x = (index: number) => margin.left + (rows.length > 1 ? index * step : plotWidth / 2);
  const y = (value: number) => margin.top + plotHeight - (value / top) * plotHeight;

  const series = names.map((_, seriesIndex) => rows.map((row, index): Point => [x(index), y(row.values[seriesIndex] ?? 0)]));
  const labelEvery = Math.max(1, Math.ceil(rows.length / Math.max(2, Math.floor(plotWidth / 56))));

  const describe = (index: number) =>
    `${rows[index].label}: ${names.map((name, s) => `${seriesCount > 1 ? `${name} ` : ""}${format(rows[index].values[s] ?? 0)}`).join(", ")}`;
  const first = rows[0];
  const last = rows[rows.length - 1];
  const summary =
    rows.length === 0
      ? `${title}. No data.`
      : `${title}, ${first.label} to ${last.label}. ` +
        names.map((name, s) => `${seriesCount > 1 ? `${name}: ` : ""}from ${format(first.values[s] ?? 0)} to ${format(last.values[s] ?? 0)}`).join("; ") +
        ".";

  function nearest(event: PointerEvent<SVGRectElement>) {
    const rect = event.currentTarget.getBoundingClientRect();
    const position = event.clientX - rect.left;
    setActive(rows.length > 1 ? Math.min(rows.length - 1, Math.max(0, Math.round(position / step))) : 0);
  }

  function onKeyDown(event: KeyboardEvent<HTMLDivElement>) {
    if (rows.length === 0) return;
    const lastIndex = rows.length - 1;
    const current = active ?? -1;
    const next =
      event.key === "ArrowRight" || event.key === "ArrowDown" ? Math.min(lastIndex, current + 1)
      : event.key === "ArrowLeft" || event.key === "ArrowUp" ? Math.max(0, current - 1)
      : event.key === "Home" ? 0
      : event.key === "End" ? lastIndex
      : null;
    if (event.key === "Escape") setActive(null);
    if (next === null) return;
    event.preventDefault();
    setActive(next);
  }

  const activeRow = active !== null ? rows[active] : undefined;

  return (
    <figure {...props} className={`m-0 w-full max-w-2xl ${className}`} style={{ color: textColor, ...style }}>
      <figcaption className="mb-3 flex flex-wrap items-baseline justify-between gap-x-4 gap-y-2">
        <span className="text-base font-semibold">{title}</span>
        {seriesCount > 1 && (
          <span aria-hidden="true" className="flex flex-wrap gap-x-4 gap-y-1 text-xs" style={{ color: mutedColor }}>
            {names.map((name, s) => (
              <span key={s} className="inline-flex items-center gap-1.5">
                <span className="h-0.5 w-3.5 rounded-full" style={{ backgroundColor: colors[s] }} />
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
        aria-label={`${title}. Use the arrow keys to read each point.`}
        aria-describedby={`${id}-summary`}
        onKeyDown={onKeyDown}
        onFocus={() => setActive((current) => current ?? (rows.length ? rows.length - 1 : null))}
        onBlur={() => setActive(null)}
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
          {rows.map((row, index) =>
            index % labelEvery === 0 || index === rows.length - 1 ? (
              <text key={index} x={x(index)} y={height - 8} textAnchor="middle" fontSize="11" fill={mutedColor}>
                {row.label}
              </text>
            ) : null,
          )}

          {/* Area washes fade to nothing at the baseline, so overlapping series stay light. */}
          {variant === "area" && (
            <defs>
              {colors.map((color, s) => (
                <linearGradient key={s} id={`${svgId}-wash-${s}`} x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0" stopColor={color} stopOpacity={seriesCount > 1 ? 0.14 : 0.18} />
                  <stop offset="1" stopColor={color} stopOpacity={0} />
                </linearGradient>
              ))}
            </defs>
          )}
          {variant === "area" &&
            series.map((points, s) =>
              points.length > 1 ? (
                <path
                  key={`area-${s}`}
                  data-fade=""
                  d={`${curvePath(points, curve === "smooth")}L${points[points.length - 1][0]},${y(0)}L${points[0][0]},${y(0)}Z`}
                  fill={`url(#${svgId}-wash-${s})`}
                />
              ) : null,
            )}
          {series.map((points, s) => (
            <path
              key={`line-${s}`}
              data-line=""
              d={curvePath(points, curve === "smooth")}
              fill="none"
              stroke={colors[s]}
              strokeWidth="2"
              strokeLinecap="round"
              strokeLinejoin="round"
              pathLength={1}
              strokeDasharray="1 1"
            />
          ))}

          {/* Points: every one when asked; always the last, ringed in the surface color. */}
          {series.map((points, s) =>
            points.map(([px, py], index) =>
              showDots || index === points.length - 1 ? (
                <circle key={`dot-${s}-${index}`} data-fade="" cx={px} cy={py} r="4" fill={colors[s]} stroke={surfaceColor} strokeWidth="2" />
              ) : null,
            ),
          )}
          {/* One series: its latest value at the end of the line. */}
          {seriesCount === 1 && last && (
            <text data-fade="" x={series[0][series[0].length - 1][0]} y={series[0][series[0].length - 1][1] - 12} textAnchor="end" fontSize="11" fontWeight="600" fill={textColor}>
              {format(last.values[0])}
            </text>
          )}

          {active !== null && (
            <g>
              <line x1={x(active)} x2={x(active)} y1={margin.top} y2={y(0)} stroke={mutedColor} strokeWidth="1" shapeRendering="crispEdges" />
              {series.map((points, s) => (
                <circle key={s} cx={points[active][0]} cy={points[active][1]} r="5" fill={colors[s]} stroke={surfaceColor} strokeWidth="2" />
              ))}
            </g>
          )}
          {/* The crosshair finds the nearest point: the whole plot is the hit area. */}
          <rect x={margin.left - step / 2} y={margin.top} width={plotWidth + step} height={plotHeight} fill="transparent" onPointerMove={nearest} onPointerLeave={() => setActive(null)} />
        </svg>

        {activeRow && (
          <div
            aria-hidden="true"
            className="pointer-events-none absolute z-10 min-w-28 rounded-lg border px-3 py-2 text-xs shadow-lg"
            style={{
              left: x(active!) > width * 0.6 ? undefined : x(active!) + 12,
              right: x(active!) > width * 0.6 ? width - x(active!) + 12 : undefined,
              top: margin.top,
              backgroundColor: surfaceColor,
              borderColor: gridColor,
              color: textColor,
            }}
          >
            <div className="mb-1" style={{ color: mutedColor }}>
              {activeRow.label}
            </div>
            {names.map((name, s) => (
              <div key={s} className="flex items-center justify-between gap-3">
                <span className="inline-flex items-center gap-1.5" style={{ color: mutedColor }}>
                  <span className="h-0.5 w-3 rounded-full" style={{ backgroundColor: colors[s] }} />
                  {name}
                </span>
                <strong className="font-semibold tabular-nums">{format(activeRow.values[s] ?? 0)}</strong>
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
            {rows.map((row, index) => (
              <tr key={index} className="border-t" style={{ borderColor: gridColor }}>
                <th scope="row" className="py-1 pr-4 font-normal">
                  {row.label}
                </th>
                {names.map((name, s) => (
                  <td key={name} className="py-1 pr-4 text-right tabular-nums">
                    {format(row.values[s] ?? 0)}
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
