import { useId, type ComponentPropsWithoutRef } from "react";

export type ProgressRingConfig = {
  value: number;
  label: string;
  size: number;
  thickness: number;
  color: string;
  gradient: boolean;
  colorEnd: string;
  trackColor: string;
  valueColor: string;
  labelColor: string;
  roundCaps: boolean;
  showValue: boolean;
  duration: number;
};

export const progressRingDefaults: ProgressRingConfig = {
  // @pui-defaults-start
  value: 72,
  label: "Storage used",
  size: 150,
  thickness: 12,
  color: "#7C3AED",
  gradient: true,
  colorEnd: "#DB2777",
  trackColor: "#E7E5E4",
  valueColor: "#0C0A09",
  labelColor: "#57534E",
  roundCaps: true,
  showValue: true,
  duration: 900,
  // @pui-defaults-end
};

type ProgressRingProps = Partial<ProgressRingConfig> & ComponentPropsWithoutRef<"div">;

/**
 * A circular progress gauge that draws itself in (CSS @starting-style) and
 * animates when the value changes. No JavaScript needed.
 */
export function ProgressRing({
  value = progressRingDefaults.value,
  label = progressRingDefaults.label,
  size = progressRingDefaults.size,
  thickness = progressRingDefaults.thickness,
  color = progressRingDefaults.color,
  gradient = progressRingDefaults.gradient,
  colorEnd = progressRingDefaults.colorEnd,
  trackColor = progressRingDefaults.trackColor,
  valueColor = progressRingDefaults.valueColor,
  labelColor = progressRingDefaults.labelColor,
  roundCaps = progressRingDefaults.roundCaps,
  showValue = progressRingDefaults.showValue,
  duration = progressRingDefaults.duration,
  className = "",
  style,
  ...props
}: ProgressRingProps) {
  const gradientId = useId();
  const percent = Math.min(100, Math.max(0, value));
  const radius = (size - thickness) / 2;
  const circumference = 2 * Math.PI * radius;
  const offset = circumference * (1 - percent / 100);

  return (
    <div
      {...props}
      role="progressbar"
      aria-valuemin={0}
      aria-valuemax={100}
      aria-valuenow={percent}
      aria-label={label}
      className={`relative inline-grid place-items-center ${className}`}
      style={{ width: size, height: size, ...style }}
    >
      <svg width={size} height={size} viewBox={`0 0 ${size} ${size}`} aria-hidden="true" className="-rotate-90">
        {gradient && (
          <defs>
            <linearGradient id={gradientId} x1="0" y1="0" x2="1" y2="1">
              <stop offset="0%" stopColor={color} />
              <stop offset="100%" stopColor={colorEnd} />
            </linearGradient>
          </defs>
        )}
        <circle cx={size / 2} cy={size / 2} r={radius} fill="none" stroke={trackColor} strokeWidth={thickness} />
        <circle
          cx={size / 2}
          cy={size / 2}
          r={radius}
          fill="none"
          stroke={gradient ? `url(#${gradientId})` : color}
          strokeWidth={thickness}
          strokeLinecap={roundCaps ? "round" : "butt"}
          strokeDasharray={circumference}
          strokeDashoffset={offset}
          className="transition-[stroke-dashoffset] ease-out starting:[stroke-dashoffset:var(--ring-empty)] motion-reduce:transition-none"
          style={{ transitionDuration: `${duration}ms`, ["--ring-empty" as string]: circumference }}
        />
      </svg>
      {showValue && (
        <div aria-hidden="true" className="absolute inset-0 grid place-content-center text-center">
          <span className="font-semibold tracking-tight tabular-nums" style={{ color: valueColor, fontSize: size * 0.22, lineHeight: 1 }}>
            {Math.round(percent)}%
          </span>
          {label && (
            <span className="mt-1 px-3 font-medium" style={{ color: labelColor, fontSize: Math.max(11, size * 0.08) }}>
              {label}
            </span>
          )}
        </div>
      )}
    </div>
  );
}
