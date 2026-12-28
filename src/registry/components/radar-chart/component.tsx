"use client";

import { useId, useState, type ComponentPropsWithoutRef, type KeyboardEvent } from "react";

import { ChartData, formatNumber } from "../../shared/parts/chart";

export type RadarAxis = { label: string; values: number[] };

export type RadarChartConfig = {
  title: string;
  data: RadarAxis[];
  seriesNames: string[];
  max: number;
  suffix: string;
  fill: number;
  series1Color: string;
  series2Color: string;
  series3Color: string;
  surfaceColor: string;
  textColor: string;
  mutedColor: string;
  gridColor: string;
  borderRadius: number;
};

export const radarChartDefaults: RadarChartConfig = {
  // @pui-defaults-start
  title: "Team skills",
  data: [
    { label: "Design", values: [8, 5] },
    { label: "Research", values: [6, 7] },
    { label: "Frontend", values: [9, 6] },
    { label: "Backend", values: [4, 9] },
    { label: "Writing", values: [7, 5] },
    { label: "Data", values: [5, 8] },
  ],
  seriesNames: ["Studio", "Platform"],
  max: 10,
  suffix: "",
  fill: 18,
  series1Color: "#6D28D9",
  series2Color: "#C2410C",
  series3Color: "#0F766E",
  surfaceColor: "#FFFFFF",
  textColor: "#1C1917",
  mutedColor: "#57534E",
  gridColor: "#D6D3D1",
  borderRadius: 16,
  // @pui-defaults-end
};

type RadarChartProps = Partial<RadarChartConfig> & ComponentPropsWithoutRef<"figure">;

const SIZE = 320;
const CENTER = SIZE / 2;
const REACH = 104;
const DASHES = ["", "7 4", "2 4"];

/**
 * Compares up to three profiles across the same few measures. Series differ
 * by line pattern as well as color. Point at a measure, or focus the chart
 * and use the arrow keys, to read every value; "Show data" is a real table.
 */
export function RadarChart({
  title = radarChartDefaults.title,
  data = radarChartDefaults.data,
  seriesNames = radarChartDefaults.seriesNames,
  max = radarChartDefaults.max,
  suffix = radarChartDefaults.suffix,
  fill = radarChartDefaults.fill,
  series1Color = radarChartDefaults.series1Color,
  series2Color = radarChartDefaults.series2Color,
  series3Color = radarChartDefaults.series3Color,
  surfaceColor = radarChartDefaults.surfaceColor,
  textColor = radarChartDefaults.textColor,
  mutedColor = radarChartDefaults.mutedColor,
  gridColor = radarChartDefaults.gridColor,
  borderRadius = radarChartDefaults.borderRadius,
  className = "",
  style,
  ...props
}: RadarChartProps) {
  const id = useId();
  const [active, setActive] = useState<number | null>(null);
  const names = seriesNames.slice(0, 3);
  const colors = [series1Color, series2Color, series3Color];
  const axes = data.map((axis) => ({
    label: axis.label,
    values: names.map((_, series) => Math.min(max, Math.max(0, axis.values[series] || 0))),
  }));
  const format = (value: number) => formatNumber(value, { suffix });
  // Rounded, so the server and the browser write the same digits.
  const point = (index: number, distance: number) => {
    const angle = (index / axes.length) * 2 * Math.PI - Math.PI / 2;
    return [CENTER + Math.cos(angle) * distance, CENTER + Math.sin(angle) * distance].map((value) => Number(value.toFixed(2)));
  };
  const outline = (distance: (index: number) => number) => axes.map((_, index) => point(index, distance(index)).join(",")).join(" ");
  const read = (index: number) =>
    `${axes[index].label}: ${names.map((name, series) => `${name} ${format(axes[index].values[series])}`).join(", ")}`;
  const shown = active === null ? undefined : axes[active];

  function onKeyDown(event: KeyboardEvent) {
    const last = axes.length - 1;
    const current = active ?? 0;
    const next =
      event.key === "ArrowRight" || event.key === "ArrowDown"
        ? current === last
          ? 0
          : current + 1
        : event.key === "ArrowLeft" || event.key === "ArrowUp"
          ? current === 0
            ? last
            : current - 1
          : event.key === "Home"
            ? 0
            : event.key === "End"
              ? last
              : null;
    if (next === null) return;
    event.preventDefault();
    setActive(next);
  }

  return (
    <figure
      {...props}
      className={`m-0 w-full max-w-md p-5 ${className}`}
      style={{ backgroundColor: surfaceColor, color: textColor, borderRadius, ...style }}
    >
      <figcaption className="flex flex-wrap items-baseline justify-between gap-x-4 gap-y-2">
        <span className="font-semibold">{title}</span>
        {names.length > 1 && (
          <span aria-hidden="true" className="flex flex-wrap gap-x-4 text-xs" style={{ color: mutedColor }}>
            {names.map((name, series) => (
              <span key={series} className="inline-flex items-center gap-1.5">
                <svg width="18" height="4">
                  <line x1="0" x2="18" y1="2" y2="2" stroke={colors[series]} strokeWidth="3" strokeDasharray={DASHES[series]} />
                </svg>
                {name}
              </span>
            ))}
          </span>
        )}
      </figcaption>
      <div
        role="group"
        tabIndex={0}
        aria-roledescription="chart"
        aria-label={`${title}. Use the arrow keys to read each measure.`}
        aria-describedby={`${id}-summary`}
        onKeyDown={onKeyDown}
        onFocus={() => setActive((current) => current ?? 0)}
        onBlur={() => setActive(null)}
        onPointerLeave={() => setActive(null)}
        className="@container rounded-lg focus-visible:outline-2 focus-visible:outline-offset-2"
        style={{ outlineColor: series1Color }}
      >
        <p id={`${id}-summary`} className="sr-only">
          {names.join(" and ")} across {axes.length} measures, from 0 to {format(max)}.
        </p>
        <svg viewBox={`-30 0 ${SIZE + 60} ${SIZE}`} aria-hidden="true" className="block h-auto w-full">
          {[0.25, 0.5, 0.75, 1].map((level) => (
            <polygon key={level} points={outline(() => REACH * level)} fill="none" stroke={gridColor} />
          ))}
          {axes.map((_, index) => {
            const [x, y] = point(index, REACH);
            return (
              <line
                key={index}
                x1={CENTER}
                y1={CENTER}
                x2={x}
                y2={y}
                stroke={active === index ? mutedColor : gridColor}
                strokeWidth={active === index ? 1.5 : 1}
              />
            );
          })}
          {names.map((name, series) => (
            <polygon
              key={name + series}
              points={outline((index) => (axes[index].values[series] / max) * REACH)}
              fill={colors[series]}
              fillOpacity={fill / 100}
              stroke={colors[series]}
              strokeWidth="2"
              strokeLinejoin="round"
              strokeDasharray={DASHES[series]}
            />
          ))}
          {shown &&
            names.map((_, series) => {
              const [x, y] = point(active!, (shown.values[series] / max) * REACH);
              return <circle key={series} cx={x} cy={y} r="5" fill={colors[series]} stroke={surfaceColor} strokeWidth="2" />;
            })}
          {axes.map((axis, index) => {
            const [x, y] = point(index, REACH + 16);
            return (
              <text
                key={index}
                x={x}
                y={y}
                dy="0.35em"
                textAnchor={Math.abs(x - CENTER) < 8 ? "middle" : x > CENTER ? "start" : "end"}
                // The drawing shrinks with its space; its words shrink less.
                className="text-[12px] @max-xs:text-[17px]"
                fontWeight={active === index ? 700 : 500}
                fill={active === index ? textColor : mutedColor}
              >
                {axis.label}
              </text>
            );
          })}
          {axes.map((_, index) => {
            // A wedge per measure: far easier to point at than a dot.
            const spread = REACH + 40;
            return (
              <polygon
                key={index}
                points={`${CENTER},${CENTER} ${point(index - 0.5, spread).join(",")} ${point(index, spread).join(",")} ${point(index + 0.5, spread).join(",")}`}
                fill="transparent"
                onPointerEnter={() => setActive(index)}
              />
            );
          })}
        </svg>
        {/* Below the drawing, so it never covers what it describes. */}
        <p aria-live="polite" className="min-h-5 text-center text-sm font-medium tabular-nums">
          {active !== null && shown ? read(active) : ""}
        </p>
      </div>
      <ChartData
        caption={title}
        columns={["Measure", ...names]}
        rows={axes.map((axis) => [axis.label, ...axis.values.map(format)])}
        mutedColor={mutedColor}
        lineColor={gridColor}
      />
    </figure>
  );
}
