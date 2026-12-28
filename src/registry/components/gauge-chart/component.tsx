import type { ComponentPropsWithoutRef } from "react";

import { formatNumber } from "../../shared/parts/chart";

export type GaugeZone = { label: string; upTo: number; color: string };

export type GaugeChartConfig = {
  label: string;
  value: number;
  min: number;
  max: number;
  prefix: string;
  suffix: string;
  zones: GaugeZone[];
  thickness: number;
  animate: boolean;
  surfaceColor: string;
  textColor: string;
  mutedColor: string;
  trackColor: string;
  borderRadius: number;
};

export const gaugeChartDefaults: GaugeChartConfig = {
  // @pui-defaults-start
  label: "Storage used",
  value: 68,
  min: 0,
  max: 100,
  prefix: "",
  suffix: "%",
  zones: [
    { label: "Plenty left", upTo: 60, color: "#15803D" },
    { label: "Filling up", upTo: 85, color: "#B45309" },
    { label: "Almost full", upTo: 100, color: "#B91C1C" },
  ],
  thickness: 16,
  animate: true,
  surfaceColor: "#FFFFFF",
  textColor: "#1C1917",
  mutedColor: "#57534E",
  trackColor: "#E7E5E4",
  borderRadius: 16,
  // @pui-defaults-end
};

type GaugeChartProps = Partial<GaugeChartConfig> & ComponentPropsWithoutRef<"div">;

/**
 * One number on a scale, with zones that say what it means. The zone is
 * written out, never color alone, and the whole thing is a
 * meter to assistive technology: "68%, Filling up".
 */
export function GaugeChart({
  label = gaugeChartDefaults.label,
  value = gaugeChartDefaults.value,
  min = gaugeChartDefaults.min,
  max = gaugeChartDefaults.max,
  prefix = gaugeChartDefaults.prefix,
  suffix = gaugeChartDefaults.suffix,
  zones = gaugeChartDefaults.zones,
  thickness = gaugeChartDefaults.thickness,
  animate = gaugeChartDefaults.animate,
  surfaceColor = gaugeChartDefaults.surfaceColor,
  textColor = gaugeChartDefaults.textColor,
  mutedColor = gaugeChartDefaults.mutedColor,
  trackColor = gaugeChartDefaults.trackColor,
  borderRadius = gaugeChartDefaults.borderRadius,
  className = "",
  style,
  ...props
}: GaugeChartProps) {
  const span = Math.max(max - min, Number.EPSILON);
  const shown = Math.min(max, Math.max(min, value));
  const share = (shown - min) / span;
  const sorted = [...zones].sort((a, b) => a.upTo - b.upTo);
  const zone = sorted.find((item) => shown <= item.upTo) ?? sorted[sorted.length - 1];
  const format = (number: number) => formatNumber(number, { prefix, suffix });

  const width = 240;
  const radius = (width - thickness) / 2;
  const base = width / 2;
  const arc = `M${thickness / 2} ${base} A${radius} ${radius} 0 0 1 ${width - thickness / 2} ${base}`;

  return (
    <div
      {...props}
      className={`w-full max-w-xs p-6 text-center ${className}`}
      style={{ backgroundColor: surfaceColor, color: textColor, borderRadius, ...style }}
    >
      <p className="mb-3 text-sm font-medium" style={{ color: mutedColor }}>
        {label}
      </p>
      <div
        role="meter"
        aria-label={label}
        aria-valuemin={min}
        aria-valuemax={max}
        aria-valuenow={shown}
        aria-valuetext={`${format(value)}${zone ? `, ${zone.label}` : ""}`}
        className="relative"
      >
        {/* pathLength makes the dash a percentage of the arc, whatever its size. */}
        <svg
          viewBox={`0 0 ${width} ${base + thickness / 2}`}
          fill="none"
          strokeWidth={thickness}
          strokeLinecap="round"
          aria-hidden="true"
          className="block h-auto w-full"
        >
          <path d={arc} stroke={trackColor} />
          {share > 0 && (
            <path
              d={arc}
              pathLength={100}
              stroke={zone?.color ?? textColor}
              strokeDasharray={`${(share * 100).toFixed(2)} 200`}
              className={
                animate
                  ? "[stroke-dashoffset:0] transition-[stroke-dashoffset] duration-1000 ease-out motion-reduce:transition-none starting:[stroke-dashoffset:100]"
                  : ""
              }
            />
          )}
        </svg>
        <p aria-hidden="true" className="absolute inset-x-0 bottom-0 text-4xl font-semibold tracking-tight tabular-nums">
          {format(value)}
        </p>
      </div>
      <div aria-hidden="true" className="mt-2 flex justify-between text-xs tabular-nums" style={{ color: mutedColor }}>
        <span>{format(min)}</span>
        <span>{format(max)}</span>
      </div>
      {zone && (
        <p aria-hidden="true" className="mt-3 inline-flex items-center gap-2 text-sm font-medium">
          <span className="size-2.5 rounded-full" style={{ backgroundColor: zone.color }} />
          {zone.label}
        </p>
      )}
    </div>
  );
}
