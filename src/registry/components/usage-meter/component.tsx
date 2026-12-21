"use client";

import { useEffect, useId, useState, type HTMLAttributes } from "react";

export type UsageMeterConfig = {
  label: string;
  value: number;
  max: number;
  unit: string;
  warnAt: number;
  dangerAt: number;
  warnText: string;
  dangerText: string;
  showPercent: boolean;
  animate: boolean;
  height: number;
  backgroundColor: string;
  textColor: string;
  mutedColor: string;
  fillColor: string;
  warnColor: string;
  dangerColor: string;
  trackColor: string;
};

export const usageMeterDefaults: UsageMeterConfig = {
  // @pui-defaults-start
  label: "Storage",
  value: 7.8,
  max: 10,
  unit: "GB",
  warnAt: 75,
  dangerAt: 90,
  warnText: "Running low on space",
  dangerText: "Almost full",
  showPercent: true,
  animate: true,
  height: 10,
  backgroundColor: "#FFFFFF",
  textColor: "#1C1917",
  mutedColor: "#57534E",
  fillColor: "#6D28D9",
  warnColor: "#B45309",
  dangerColor: "#B91C1C",
  trackColor: "#E7E5E4",
  // @pui-defaults-end
};

type UsageMeterProps = Partial<UsageMeterConfig> &
  HTMLAttributes<HTMLDivElement>;

/** 7.8 → "7.8", 7 → "7", 1234.5 → "1,234.5". */
const format = (value: number) =>
  value.toLocaleString("en-US", { maximumFractionDigits: 2 });

/**
 * How much of something is used, like storage or seats. It's a meter (a
 * level), not a progress bar (a task), so it has role="meter" with the
 * amount in words. Warning levels change the color and also show a
 * message with an icon, so the state never relies on color alone.
 */
export function UsageMeter({
  label = usageMeterDefaults.label,
  value = usageMeterDefaults.value,
  max = usageMeterDefaults.max,
  unit = usageMeterDefaults.unit,
  warnAt = usageMeterDefaults.warnAt,
  dangerAt = usageMeterDefaults.dangerAt,
  warnText = usageMeterDefaults.warnText,
  dangerText = usageMeterDefaults.dangerText,
  showPercent = usageMeterDefaults.showPercent,
  animate = usageMeterDefaults.animate,
  height = usageMeterDefaults.height,
  backgroundColor = usageMeterDefaults.backgroundColor,
  textColor = usageMeterDefaults.textColor,
  mutedColor = usageMeterDefaults.mutedColor,
  fillColor = usageMeterDefaults.fillColor,
  warnColor = usageMeterDefaults.warnColor,
  dangerColor = usageMeterDefaults.dangerColor,
  trackColor = usageMeterDefaults.trackColor,
  className = "",
  style,
  ...props
}: UsageMeterProps) {
  const id = useId();
  // Start empty and fill in once, unless motion is reduced or turned off.
  const [mounted, setMounted] = useState(false);
  const shown = !animate || mounted;
  useEffect(() => {
    if (!animate) return;
    const frame = requestAnimationFrame(() => setMounted(true));
    return () => cancelAnimationFrame(frame);
  }, [animate]);

  const safeMax = max > 0 ? max : 1;
  const clamped = Math.min(Math.max(value, 0), safeMax);
  // The text tells the real amount, even over the limit; the bar stops at full.
  const used = Math.max(value, 0);
  const percent = Math.round((used / safeMax) * 100);
  const level =
    percent >= dangerAt ? "danger" : percent >= warnAt ? "warn" : "ok";
  const color =
    level === "danger" ? dangerColor : level === "warn" ? warnColor : fillColor;
  const message =
    level === "danger" ? dangerText : level === "warn" ? warnText : "";
  const unitText = unit ? ` ${unit}` : "";
  const amount = `${format(used)}${unitText} of ${format(safeMax)}${unitText}`;

  return (
    <div
      {...props}
      className={`w-full max-w-sm space-y-2 ${className}`}
      style={{ backgroundColor, color: textColor, ...style }}
    >
      <div className="flex items-baseline justify-between gap-3 text-sm">
        <span id={`${id}-label`} className="font-semibold">
          {label}
        </span>
        <span className="tabular-nums" style={{ color: mutedColor }}>
          {amount}
          {showPercent && <span> · {percent}%</span>}
        </span>
      </div>
      <div
        role="meter"
        aria-labelledby={`${id}-label`}
        aria-valuemin={0}
        aria-valuemax={safeMax}
        aria-valuenow={clamped}
        aria-valuetext={`${amount} used, ${percent}%${message ? `. ${message}` : ""}`}
        className="overflow-hidden rounded-full"
        style={{ height, backgroundColor: trackColor }}
      >
        <div
          className="h-full rounded-full motion-safe:transition-[width,background-color] motion-safe:duration-700 motion-safe:ease-out"
          style={{
            width: `${shown ? Math.min(percent, 100) : 0}%`,
            backgroundColor: color,
          }}
        />
      </div>
      {message && (
        <p
          className="flex items-center gap-1.5 text-sm font-medium"
          style={{ color }}
        >
          <svg
            viewBox="0 0 24 24"
            aria-hidden="true"
            className="size-4 shrink-0"
            fill="none"
            stroke="currentColor"
            strokeWidth="2"
            strokeLinecap="round"
            strokeLinejoin="round"
          >
            <path d="M12 9v4M12 17h.01M10.29 3.86 1.82 18a2 2 0 0 0 1.71 3h16.94a2 2 0 0 0 1.71-3L13.71 3.86a2 2 0 0 0-3.42 0Z" />
          </svg>
          {message}
        </p>
      )}
    </div>
  );
}
