"use client";

import { useId, type ComponentPropsWithoutRef } from "react";

export type ProgressBarConfig = {
  label: string;
  value: number;
  showLabel: boolean;
  showValue: boolean;
  fillColor: string;
  gradient: boolean;
  fillColorEnd: string;
  trackColor: string;
  labelColor: string;
  height: number;
  shape: "pill" | "square";
  width: number;
};

export const progressBarDefaults: ProgressBarConfig = {
  // @pui-defaults-start
  label: "Uploading files",
  value: 64,
  showLabel: true,
  showValue: true,
  fillColor: "#6D28D9",
  gradient: true,
  fillColorEnd: "#C026D3",
  trackColor: "#E7E5E4",
  labelColor: "#0C0A09",
  height: 10,
  shape: "pill",
  width: 360,
  // @pui-defaults-end
};

type ProgressBarProps = Partial<ProgressBarConfig> & ComponentPropsWithoutRef<"div">;

export function ProgressBar({
  label = progressBarDefaults.label,
  value = progressBarDefaults.value,
  showLabel = progressBarDefaults.showLabel,
  showValue = progressBarDefaults.showValue,
  fillColor = progressBarDefaults.fillColor,
  gradient = progressBarDefaults.gradient,
  fillColorEnd = progressBarDefaults.fillColorEnd,
  trackColor = progressBarDefaults.trackColor,
  labelColor = progressBarDefaults.labelColor,
  height = progressBarDefaults.height,
  shape = progressBarDefaults.shape,
  width = progressBarDefaults.width,
  className = "",
  style,
  ...props
}: ProgressBarProps) {
  const labelId = useId();
  const percent = Math.min(100, Math.max(0, value));
  const radius = shape === "pill" ? 9999 : 2;

  return (
    <div {...props} className={`w-full ${className}`} style={{ maxWidth: width, ...style }}>
      {(showLabel || showValue) && (
        <div
          className="mb-2 flex items-center justify-between gap-4 text-sm font-medium"
          style={{ color: labelColor }}
        >
          {showLabel && <span id={labelId}>{label}</span>}
          {showValue && (
            <span aria-hidden="true" className="ml-auto tabular-nums opacity-70">
              {Math.round(percent)}%
            </span>
          )}
        </div>
      )}

      <div
        role="progressbar"
        aria-valuemin={0}
        aria-valuemax={100}
        aria-valuenow={percent}
        aria-labelledby={showLabel ? labelId : undefined}
        aria-label={showLabel ? undefined : label}
        className="overflow-hidden"
        style={{ height, backgroundColor: trackColor, borderRadius: radius }}
      >
        <div
          className="h-full transition-[width] duration-500 ease-out motion-reduce:transition-none"
          style={{
            width: `${percent}%`,
            borderRadius: radius,
            background: gradient
              ? `linear-gradient(90deg, ${fillColor}, ${fillColorEnd})`
              : fillColor,
          }}
        />
      </div>
    </div>
  );
}
