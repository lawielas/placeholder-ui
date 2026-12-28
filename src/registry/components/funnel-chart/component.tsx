import type { ComponentPropsWithoutRef } from "react";

import { formatNumber } from "../../shared/parts/chart";

export type FunnelStage = { label: string; value: number };

export type FunnelChartConfig = {
  title: string;
  stages: FunnelStage[];
  compact: boolean;
  showDrop: boolean;
  stageHeight: number;
  surfaceColor: string;
  textColor: string;
  mutedColor: string;
  accentColor: string;
  borderColor: string;
  borderRadius: number;
};

export const funnelChartDefaults: FunnelChartConfig = {
  // @pui-defaults-start
  title: "From visit to customer",
  stages: [
    { label: "Visited", value: 24800 },
    { label: "Signed up", value: 6200 },
    { label: "Finished setup", value: 3950 },
    { label: "Paid", value: 1185 },
  ],
  compact: false,
  showDrop: true,
  stageHeight: 56,
  surfaceColor: "#FFFFFF",
  textColor: "#1C1917",
  mutedColor: "#57534E",
  accentColor: "#C2410C",
  borderColor: "#E7E5E4",
  borderRadius: 16,
  // @pui-defaults-end
};

type FunnelChartProps = Partial<FunnelChartConfig> & ComponentPropsWithoutRef<"figure">;

const percent = (part: number, whole: number) => (whole > 0 ? `${Number(((part / whole) * 100).toFixed(1))}%` : "0%");

/**
 * How many make it from one step to the next. Numbers sit beside the shape,
 * not on it, so narrow stages stay readable, and the biggest loss is named
 * in words above the chart.
 */
export function FunnelChart({
  title = funnelChartDefaults.title,
  stages = funnelChartDefaults.stages,
  compact = funnelChartDefaults.compact,
  showDrop = funnelChartDefaults.showDrop,
  stageHeight = funnelChartDefaults.stageHeight,
  surfaceColor = funnelChartDefaults.surfaceColor,
  textColor = funnelChartDefaults.textColor,
  mutedColor = funnelChartDefaults.mutedColor,
  accentColor = funnelChartDefaults.accentColor,
  borderColor = funnelChartDefaults.borderColor,
  borderRadius = funnelChartDefaults.borderRadius,
  className = "",
  style,
  ...props
}: FunnelChartProps) {
  const steps = stages.map((stage) => ({ label: stage.label, value: Math.max(0, stage.value || 0) }));
  const first = steps[0]?.value ?? 0;
  const top = Math.max(...steps.map((step) => step.value), 1);
  const lost = steps
    .slice(1)
    .map((step, index) => ({ from: steps[index], to: step, share: steps[index].value ? 1 - step.value / steps[index].value : 0 }));
  const worst = lost.reduce<(typeof lost)[number] | null>((found, item) => (item.share > (found?.share ?? 0) ? item : found), null);

  return (
    <figure
      {...props}
      className={`@container m-0 w-full max-w-xl p-5 ${className}`}
      style={{ backgroundColor: surfaceColor, color: textColor, borderRadius, ...style }}
    >
      <figcaption className="mb-5">
        <span className="block font-semibold">{title}</span>
        {worst && (
          <span className="mt-1 block text-sm text-pretty" style={{ color: mutedColor }}>
            Biggest loss: {percent(worst.from.value - worst.to.value, worst.from.value)} between “{worst.from.label}” and “{worst.to.label}
            ”.
          </span>
        )}
      </figcaption>
      <ol className="flex flex-col gap-1">
        {steps.map((step, index) => {
          const own = step.value / top;
          const next = (steps[index + 1]?.value ?? step.value) / top;
          const edge = (share: number) => `${(50 - Math.max(share, 0.02) * 50).toFixed(2)}%`;
          const far = (share: number) => `${(50 + Math.max(share, 0.02) * 50).toFixed(2)}%`;
          return (
            <li
              key={`${step.label}-${index}`}
              className="grid grid-cols-[1fr_1.1fr] items-center gap-4 @md:grid-cols-[1fr_1.6fr]"
              style={{ minHeight: stageHeight }}
            >
              <div className="min-w-0 border-t py-2" style={{ borderColor }}>
                <p className="truncate text-sm font-medium">{step.label}</p>
                <p className="flex flex-wrap items-baseline gap-x-2 tabular-nums">
                  <span className="text-lg font-semibold">{formatNumber(step.value, { compact })}</span>
                  {index > 0 && (
                    <span className="text-xs" style={{ color: mutedColor }}>
                      {percent(step.value, first)} of all
                      {showDrop ? `, ${percent(step.value, steps[index - 1].value)} of the last step` : ""}
                    </span>
                  )}
                </p>
              </div>
              <div
                aria-hidden="true"
                className="h-full"
                style={{
                  clipPath: `polygon(${edge(own)} 0, ${far(own)} 0, ${far(next)} 100%, ${edge(next)} 100%)`,
                  backgroundColor: `color-mix(in srgb, ${accentColor} ${100 - (index / Math.max(steps.length - 1, 1)) * 45}%, ${surfaceColor})`,
                }}
              />
            </li>
          );
        })}
      </ol>
    </figure>
  );
}
