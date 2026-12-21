"use client";

import { useEffect, useId, useRef, useState, type HTMLAttributes, type KeyboardEvent } from "react";

export type DonutChartConfig = {
  title: string;
  data: { label: string; value: number }[];
  colors: string;
  centerLabel: string;
  thickness: number;
  size: number;
  prefix: string;
  suffix: string;
  compact: boolean;
  animate: boolean;
  textColor: string;
  mutedColor: string;
  surfaceColor: string;
};

export const donutChartDefaults: DonutChartConfig = {
  // @pui-defaults-start
  title: "Traffic sources",
  data: [
    { label: "Search", value: 4200 },
    { label: "Direct", value: 2800 },
    { label: "Social", value: 1600 },
    { label: "Referral", value: 900 },
    { label: "Email", value: 500 },
  ],
  colors: "#257DE0, #F47230, #00B894, #F2A600, #EE7FAC, #008A17, #6A4CE2, #EC4647",
  centerLabel: "Visits",
  thickness: 28,
  size: 220,
  prefix: "",
  suffix: "",
  compact: true,
  animate: true,
  textColor: "#191919",
  mutedColor: "#666666",
  surfaceColor: "#FFFFFF",
  // @pui-defaults-end
};

type DonutChartProps = Partial<DonutChartConfig> &
  HTMLAttributes<HTMLElement> & {
    /** Your data, instead of the `data` text. */
    slices?: { label: string; value: number }[];
  };

type Slice = { label: string; value: number };

/** Slices with a label and a value above zero. */
function parseSlices(source: Slice[]): Slice[] {
  return source.filter((slice) => slice.label.trim() && Number.isFinite(slice.value) && slice.value > 0);
}

function formatValue(value: number, prefix: string, suffix: string, compact: boolean) {
  const units: [number, string][] = [[1e9, "B"], [1e6, "M"], [1e3, "K"]];
  const unit = compact ? units.find(([size]) => Math.abs(value) >= size) : undefined;
  const number = unit
    ? `${Number((value / unit[0]).toFixed(1))}${unit[1]}`
    : value.toLocaleString("en-US", { maximumFractionDigits: 2 });
  return `${prefix}${number}${suffix}`;
}

/** Shares that add up to exactly 100 (largest remainder), as whole percents. */
function percents(values: number[]) {
  const total = values.reduce((sum, value) => sum + value, 0) || 1;
  const exact = values.map((value) => (value / total) * 100);
  const floored = exact.map(Math.floor);
  let left = 100 - floored.reduce((sum, value) => sum + value, 0);
  exact
    .map((value, index) => ({ index, remainder: value - Math.floor(value) }))
    .sort((a, b) => b.remainder - a.remainder)
    .forEach(({ index }) => {
      if (left-- > 0) floored[index]++;
    });
  return floored;
}

const REDUCED_MOTION = "(prefers-reduced-motion: reduce)";
const GAP = 2;

/**
 * A donut chart: up to eight slices that sweep in around the ring, with 2px
 * gaps between them. The center shows the total, or the hovered slice's
 * share. The legend lists every slice with its value and share, so nothing
 * depends on color or hovering. Keyboard: focus the chart, then arrow keys
 * move between slices and each is read aloud. Still with reduced motion.
 */
export function DonutChart({
  title = donutChartDefaults.title,
  data = donutChartDefaults.data,
  colors: colorsText = donutChartDefaults.colors,
  centerLabel = donutChartDefaults.centerLabel,
  thickness = donutChartDefaults.thickness,
  size = donutChartDefaults.size,
  prefix = donutChartDefaults.prefix,
  suffix = donutChartDefaults.suffix,
  compact = donutChartDefaults.compact,
  animate = donutChartDefaults.animate,
  textColor = donutChartDefaults.textColor,
  mutedColor = donutChartDefaults.mutedColor,
  surfaceColor = donutChartDefaults.surfaceColor,
  slices: slicesProp,
  className = "",
  style,
  ...props
}: DonutChartProps) {
  const id = useId();
  const slices = (slicesProp ?? parseSlices(data)).slice(0, 8);
  const colors = colorsText.split(",").map((color) => color.trim());
  const format = (value: number) => formatValue(value, prefix, suffix, compact);
  const svgRef = useRef<SVGSVGElement>(null);
  const [active, setActive] = useState<number | null>(null);

  const total = slices.reduce((sum, slice) => sum + slice.value, 0);
  const shares = percents(slices.map((slice) => slice.value));
  const radius = (size - thickness) / 2 - 4;
  const circumference = 2 * Math.PI * radius;
  const gap = slices.length > 1 ? GAP : 0;

  // Each slice's arc, as a dash along the circle (starting at 12 o'clock).
  const lengths = slices.map((slice) => (slice.value / (total || 1)) * circumference);
  const arcs = lengths.map((length, index) => ({
    start: lengths.slice(0, index).reduce((sum, value) => sum + value, 0),
    length,
    dash: Math.max(0, length - gap),
  }));

  // The ring sweeps in: each slice draws during its own share of the time.
  useEffect(() => {
    const svg = svgRef.current;
    if (!animate || !svg || window.matchMedia?.(REDUCED_MOTION).matches) return;
    const duration = 900;
    const animations = [...svg.querySelectorAll<SVGCircleElement>("[data-slice]")].flatMap((circle, index) => {
      const arc = arcs[index];
      if (!arc || typeof circle.animate !== "function") return [];
      return [
        circle.animate([{ strokeDasharray: `0 ${circumference}` }, { strokeDasharray: `${arc.dash} ${circumference}` }], {
          duration: Math.max(80, (arc.length / circumference) * duration),
          delay: (arc.start / circumference) * duration,
          easing: "linear",
          fill: "backwards",
        }),
      ];
    });
    return () => animations.forEach((animation) => animation.cancel());
    // arcs derive from the data and size.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [animate, data, slicesProp, size, thickness]);

  const describe = (index: number) => `${slices[index].label}: ${format(slices[index].value)}, ${shares[index]}%`;
  const summary =
    slices.length === 0
      ? `${title}. No data.`
      : `${title}. Total ${format(total)}. ${slices.map((slice, index) => `${slice.label} ${shares[index]}%`).join(", ")}.`;

  function onKeyDown(event: KeyboardEvent<HTMLDivElement>) {
    if (slices.length === 0) return;
    const last = slices.length - 1;
    const current = active ?? -1;
    const next =
      event.key === "ArrowRight" || event.key === "ArrowDown" ? (current >= last ? 0 : current + 1)
      : event.key === "ArrowLeft" || event.key === "ArrowUp" ? (current <= 0 ? last : current - 1)
      : event.key === "Home" ? 0
      : event.key === "End" ? last
      : null;
    if (event.key === "Escape") setActive(null);
    if (next === null) return;
    event.preventDefault();
    setActive(next);
  }

  const center = size / 2;
  const focus = active !== null ? slices[active] : undefined;

  return (
    <figure {...props} className={`m-0 inline-flex flex-col gap-4 ${className}`} style={{ color: textColor, ...style }}>
      <figcaption className="text-base font-semibold">{title}</figcaption>
      <div className="flex flex-wrap items-center gap-6">
        <div
          tabIndex={0}
          role="group"
          aria-roledescription="chart"
          aria-label={`${title}. Use the arrow keys to read each slice.`}
          aria-describedby={`${id}-summary`}
          onKeyDown={onKeyDown}
          onFocus={() => setActive((current) => current ?? (slices.length ? 0 : null))}
          onBlur={() => setActive(null)}
          className="relative shrink-0 rounded-full focus-visible:outline-2 focus-visible:outline-offset-4"
          style={{ width: size, height: size, outlineColor: colors[0] }}
        >
          <p id={`${id}-summary`} className="sr-only">
            {summary}
          </p>
          <svg ref={svgRef} width={size} height={size} viewBox={`0 0 ${size} ${size}`} aria-hidden="true" className="block">
            <g transform={`rotate(-90 ${center} ${center})`}>
              {slices.map((slice, index) => (
                <circle
                  key={index}
                  data-slice=""
                  cx={center}
                  cy={center}
                  r={radius}
                  fill="none"
                  stroke={colors[index % colors.length]}
                  strokeWidth={active === index ? thickness + 6 : thickness}
                  strokeDasharray={`${arcs[index].dash} ${circumference}`}
                  strokeDashoffset={-arcs[index].start}
                  opacity={active !== null && active !== index ? 0.45 : 1}
                  className="cursor-pointer transition-[stroke-width,opacity] duration-200 motion-reduce:transition-none"
                  onPointerEnter={() => setActive(index)}
                  onPointerLeave={() => setActive(null)}
                />
              ))}
            </g>
          </svg>
          <div aria-hidden="true" className="pointer-events-none absolute inset-0 grid place-content-center text-center">
            <span className="text-2xl font-semibold tracking-tight">{focus ? `${shares[active!]}%` : format(total)}</span>
            <span className="max-w-[9rem] truncate text-xs" style={{ color: mutedColor }}>
              {focus ? focus.label : centerLabel}
            </span>
          </div>
        </div>

        <ul className="m-0 flex min-w-40 list-none flex-col gap-1.5 p-0 text-sm">
          {slices.map((slice, index) => (
            <li
              key={index}
              className="flex items-center justify-between gap-6 rounded-md px-1.5 py-0.5 transition-colors"
              style={{ backgroundColor: active === index ? `color-mix(in srgb, ${textColor} 6%, ${surfaceColor})` : undefined }}
              onPointerEnter={() => setActive(index)}
              onPointerLeave={() => setActive(null)}
            >
              <span className="inline-flex items-center gap-2">
                <span aria-hidden="true" className="size-2.5 rounded-[3px]" style={{ backgroundColor: colors[index % colors.length] }} />
                {slice.label}
              </span>
              <span className="tabular-nums" style={{ color: mutedColor }}>
                <strong className="font-semibold" style={{ color: textColor }}>
                  {format(slice.value)}
                </strong>{" "}
                · {shares[index]}%
              </span>
            </li>
          ))}
        </ul>
      </div>
      <p aria-live="polite" className="sr-only">
        {active !== null && slices[active] ? describe(active) : ""}
      </p>
    </figure>
  );
}
