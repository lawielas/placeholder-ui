"use client";

import { useId, useState, type CSSProperties, type HTMLAttributes } from "react";

export type RangeSliderConfig = {
  label: string;
  min: number;
  max: number;
  step: number;
  startLow: number;
  startHigh: number;
  prefix: string;
  suffix: string;
  showValues: boolean;
  width: number;
  textColor: string;
  trackColor: string;
  fillColor: string;
  thumbColor: string;
};

export const rangeSliderDefaults: RangeSliderConfig = {
  // @pui-defaults-start
  label: "Price",
  min: 0,
  max: 1000,
  step: 10,
  startLow: 200,
  startHigh: 750,
  prefix: "$",
  suffix: "",
  showValues: true,
  width: 360,
  textColor: "#1C1917",
  trackColor: "#E7E5E4",
  fillColor: "#6D28D9",
  thumbColor: "#FFFFFF",
  // @pui-defaults-end
};

type RangeSliderProps = Partial<RangeSliderConfig> &
  Omit<HTMLAttributes<HTMLDivElement>, "onChange"> & {
    onChange?: (low: number, high: number) => void;
  };

// Thumb styles for both engines; the inputs themselves ignore the pointer
// so the lower one never blocks the upper one; only the thumbs catch it.
const THUMB =
  "[&::-webkit-slider-thumb]:pointer-events-auto [&::-webkit-slider-thumb]:size-5 [&::-webkit-slider-thumb]:cursor-grab [&::-webkit-slider-thumb]:appearance-none [&::-webkit-slider-thumb]:rounded-full [&::-webkit-slider-thumb]:border-2 [&::-webkit-slider-thumb]:border-(--fill) [&::-webkit-slider-thumb]:bg-(--thumb) [&::-webkit-slider-thumb]:shadow-md active:[&::-webkit-slider-thumb]:cursor-grabbing focus-visible:[&::-webkit-slider-thumb]:ring-4 focus-visible:[&::-webkit-slider-thumb]:ring-(--ring) " +
  "[&::-moz-range-thumb]:pointer-events-auto [&::-moz-range-thumb]:size-5 [&::-moz-range-thumb]:cursor-grab [&::-moz-range-thumb]:rounded-full [&::-moz-range-thumb]:border-2 [&::-moz-range-thumb]:border-(--fill) [&::-moz-range-thumb]:bg-(--thumb) [&::-moz-range-thumb]:shadow-md focus-visible:[&::-moz-range-thumb]:ring-4 focus-visible:[&::-moz-range-thumb]:ring-(--ring)";

/**
 * A two-thumb range (e.g. a price filter). It's two native range inputs on
 * one track, so dragging, arrow keys, Page Up/Down, Home/End and screen
 * readers all work; each has its own label ("Minimum price") and spoken
 * value ("$200"). The thumbs can't cross.
 */
export function RangeSlider({
  label = rangeSliderDefaults.label,
  min: rangeMin = rangeSliderDefaults.min,
  max: rangeMax = rangeSliderDefaults.max,
  step: rangeStep = rangeSliderDefaults.step,
  startLow = rangeSliderDefaults.startLow,
  startHigh = rangeSliderDefaults.startHigh,
  prefix = rangeSliderDefaults.prefix,
  suffix = rangeSliderDefaults.suffix,
  showValues = rangeSliderDefaults.showValues,
  width = rangeSliderDefaults.width,
  textColor = rangeSliderDefaults.textColor,
  trackColor = rangeSliderDefaults.trackColor,
  fillColor = rangeSliderDefaults.fillColor,
  thumbColor = rangeSliderDefaults.thumbColor,
  onChange,
  className = "",
  style,
  ...props
}: RangeSliderProps) {
  const labelId = useId();
  // Accept any combination: order the bounds, keep the step positive, and
  // clamp the starting values inside them with at least one step between.
  const from = Math.min(rangeMin, rangeMax);
  const to = Math.max(rangeMin, rangeMax, from + 2 * Math.max(1, rangeStep));
  const step = Math.max(1, Math.min(rangeStep, (to - from) / 2));
  const clamp = (value: number) => Math.min(to, Math.max(from, value));
  const [low, setLow] = useState(() => Math.min(clamp(Math.min(startLow, startHigh)), to - step));
  const [high, setHigh] = useState(() => Math.max(clamp(Math.max(startLow, startHigh)), low + step));
  const min = from;
  const max = to;

  const span = Math.max(1, max - min);
  const percent = (value: number) => ((value - min) / span) * 100;
  const format = (value: number) => `${prefix}${value.toLocaleString("en-US")}${suffix}`;
  const lower = label.toLowerCase();

  function update(nextLow: number, nextHigh: number) {
    setLow(nextLow);
    setHigh(nextHigh);
    onChange?.(nextLow, nextHigh);
  }

  const input = `pointer-events-none absolute inset-x-0 top-1/2 m-0 h-5 w-full -translate-y-1/2 appearance-none bg-transparent focus-visible:outline-none ${THUMB}`;

  return (
    <div
      {...props}
      role="group"
      aria-labelledby={labelId}
      className={`max-w-full ${className}`}
      style={{ width, color: textColor, "--fill": fillColor, "--thumb": thumbColor, "--ring": `color-mix(in srgb, ${fillColor} 30%, transparent)`, ...style } as CSSProperties}
    >
      <div className="mb-3 flex items-baseline justify-between gap-4">
        <span id={labelId} className="text-sm font-semibold">
          {label}
        </span>
        {showValues && (
          <span aria-hidden="true" className="text-sm font-medium tabular-nums">
            {format(low)} – {format(high)}
          </span>
        )}
      </div>

      <div className="relative h-5">
        <div className="absolute inset-x-0 top-1/2 h-1.5 -translate-y-1/2 rounded-full" style={{ backgroundColor: trackColor }} />
        <div
          className="absolute top-1/2 h-1.5 -translate-y-1/2 rounded-full"
          style={{ left: `${percent(low)}%`, right: `${100 - percent(high)}%`, backgroundColor: fillColor }}
        />
        <input
          type="range"
          aria-label={`Minimum ${lower}`}
          aria-valuetext={format(low)}
          min={min}
          max={max}
          step={step}
          value={low}
          onChange={(event) => update(Math.min(Number(event.target.value), high - step), high)}
          className={input}
          // When both thumbs meet at the top end, keep the lower one reachable.
          style={{ zIndex: low > max - (max - min) / 10 ? 3 : 2 }}
        />
        <input
          type="range"
          aria-label={`Maximum ${lower}`}
          aria-valuetext={format(high)}
          min={min}
          max={max}
          step={step}
          value={high}
          onChange={(event) => update(low, Math.max(Number(event.target.value), low + step))}
          className={input}
          style={{ zIndex: 2 }}
        />
      </div>

      {showValues && (
        <div aria-hidden="true" className="mt-2 flex justify-between text-xs opacity-75 tabular-nums">
          <span>{format(min)}</span>
          <span>{format(max)}</span>
        </div>
      )}
    </div>
  );
}
