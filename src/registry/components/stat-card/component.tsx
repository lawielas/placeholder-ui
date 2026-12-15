import type { ComponentPropsWithoutRef } from "react";

export type StatCardConfig = {
  label: string;
  value: string;
  change: string;
  changeLabel: string;
  trend: "up" | "down" | "neutral";
  showSparkline: boolean;
  backgroundColor: string;
  borderColor: string;
  labelColor: string;
  valueColor: string;
  positiveColor: string;
  negativeColor: string;
  valueSize: number;
  borderRadius: number;
  padding: number;
};

export const statCardDefaults: StatCardConfig = {
  // @pui-defaults-start
  label: "Total revenue",
  value: "$48,250",
  change: "12.8%",
  changeLabel: "this month",
  trend: "up",
  showSparkline: true,
  backgroundColor: "#FFFFFF",
  borderColor: "#E7E5E4",
  labelColor: "#6B6866",
  valueColor: "#0C0A09",
  positiveColor: "#15803D",
  negativeColor: "#B91C1C",
  valueSize: 32,
  borderRadius: 16,
  padding: 24,
  // @pui-defaults-end
};

const SPARKLINES = {
  up: "M0 26 L12 22 L24 24 L36 16 L48 18 L60 10 L72 12 L84 4",
  down: "M0 4 L12 8 L24 6 L36 14 L48 12 L60 20 L72 18 L84 26",
  neutral: "M0 16 L12 12 L24 18 L36 14 L48 17 L60 13 L72 16 L84 15",
};

const TREND_TEXT = { up: "Increased by", down: "Decreased by", neutral: "Changed by" };

type StatCardProps = Partial<StatCardConfig> & ComponentPropsWithoutRef<"div">;

export function StatCard({
  label = statCardDefaults.label,
  value = statCardDefaults.value,
  change = statCardDefaults.change,
  changeLabel = statCardDefaults.changeLabel,
  trend = statCardDefaults.trend,
  showSparkline = statCardDefaults.showSparkline,
  backgroundColor = statCardDefaults.backgroundColor,
  borderColor = statCardDefaults.borderColor,
  labelColor = statCardDefaults.labelColor,
  valueColor = statCardDefaults.valueColor,
  positiveColor = statCardDefaults.positiveColor,
  negativeColor = statCardDefaults.negativeColor,
  valueSize = statCardDefaults.valueSize,
  borderRadius = statCardDefaults.borderRadius,
  padding = statCardDefaults.padding,
  className = "",
  style,
  ...props
}: StatCardProps) {
  const trendColor =
    trend === "up" ? positiveColor : trend === "down" ? negativeColor : labelColor;

  return (
    <div
      {...props}
      className={`w-full max-w-xs border ${className}`}
      style={{ backgroundColor, borderColor, borderRadius, padding, ...style }}
    >
      <dl className="flex items-end justify-between gap-4">
        <div className="min-w-0 space-y-1">
          <dt className="text-sm font-medium" style={{ color: labelColor }}>
            {label}
          </dt>
          <dd
            className="font-semibold tracking-tight tabular-nums"
            style={{ color: valueColor, fontSize: valueSize, lineHeight: 1.1 }}
          >
            {value}
          </dd>
        </div>

        {showSparkline && (
          <svg
            viewBox="0 0 84 30"
            width="84"
            height="30"
            aria-hidden="true"
            className="shrink-0"
          >
            <path
              d={SPARKLINES[trend]}
              fill="none"
              stroke={trendColor}
              strokeWidth="2"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
          </svg>
        )}
      </dl>

      {change && (
        <p className="mt-3 flex items-center gap-1.5 text-sm">
          <span
            className="inline-flex items-center gap-1 font-semibold"
            style={{ color: trendColor }}
          >
            <svg
              viewBox="0 0 16 16"
              width="14"
              height="14"
              aria-hidden="true"
              style={{
                transform:
                  trend === "down" ? "rotate(90deg)" : trend === "neutral" ? "rotate(45deg)" : undefined,
              }}
            >
              <path
                d="M4 12 L12 4 M6 4 H12 V10"
                fill="none"
                stroke="currentColor"
                strokeWidth="1.75"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
            </svg>
            <span className="sr-only">{TREND_TEXT[trend]} </span>
            {change}
          </span>
          {changeLabel && <span style={{ color: labelColor }}>{changeLabel}</span>}
        </p>
      )}
    </div>
  );
}
