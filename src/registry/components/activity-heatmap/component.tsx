import type { ComponentPropsWithoutRef } from "react";

import { formatNumber } from "../../shared/parts/chart";

export type HeatmapRow = { label: string; values: number[] };

export type ActivityHeatmapConfig = {
  title: string;
  data: HeatmapRow[];
  columns: string[];
  unit: string;
  showValues: boolean;
  lessLabel: string;
  moreLabel: string;
  cellHeight: number;
  gap: number;
  surfaceColor: string;
  textColor: string;
  mutedColor: string;
  lowColor: string;
  highColor: string;
  cellRadius: number;
  borderRadius: number;
};

export const activityHeatmapDefaults: ActivityHeatmapConfig = {
  // @pui-defaults-start
  title: "When people visit",
  data: [
    { label: "Mon", values: [12, 48, 86, 74, 52, 20] },
    { label: "Tue", values: [10, 55, 92, 81, 60, 24] },
    { label: "Wed", values: [14, 52, 98, 88, 57, 22] },
    { label: "Thu", values: [11, 50, 90, 79, 63, 31] },
    { label: "Fri", values: [9, 44, 70, 66, 48, 38] },
    { label: "Sat", values: [6, 18, 34, 42, 45, 40] },
    { label: "Sun", values: [5, 14, 30, 38, 41, 26] },
  ],
  columns: ["6 am", "9 am", "Noon", "3 pm", "6 pm", "9 pm"],
  unit: "visits",
  showValues: true,
  lessLabel: "Fewer",
  moreLabel: "More",
  cellHeight: 36,
  gap: 4,
  surfaceColor: "#FFFFFF",
  textColor: "#1C1917",
  mutedColor: "#57534E",
  lowColor: "#EFF6FF",
  highColor: "#1E40AF",
  cellRadius: 6,
  borderRadius: 16,
  // @pui-defaults-end
};

type ActivityHeatmapProps = Partial<ActivityHeatmapConfig> & ComponentPropsWithoutRef<"figure">;

const channels = (hex: string) => [1, 3, 5].map((start) => parseInt(hex.slice(start, start + 2), 16));

/** The color `share` of the way from one hex color to another, and black or white: whichever reads better on it. */
function cellColors(low: string, high: string, share: number) {
  const from = channels(low);
  const rgb = channels(high).map((value, index) => Math.round(from[index] + (value - from[index]) * share));
  const [r, g, b] = rgb.map((value) => (value / 255 <= 0.04045 ? value / 255 / 12.92 : ((value / 255 + 0.055) / 1.055) ** 2.4));
  const luminance = 0.2126 * r + 0.7152 * g + 0.0722 * b;
  return { backgroundColor: `rgb(${rgb.join(", ")})`, color: luminance > 0.179 ? "#000000" : "#FFFFFF" };
}

/**
 * A grid that shows when or where something happens most. It is a real table:
 * screen readers move through it cell by cell and hear the row and column,
 * and the text on every cell picks black or white for contrast.
 */
export function ActivityHeatmap({
  title = activityHeatmapDefaults.title,
  data = activityHeatmapDefaults.data,
  columns = activityHeatmapDefaults.columns,
  unit = activityHeatmapDefaults.unit,
  showValues = activityHeatmapDefaults.showValues,
  lessLabel = activityHeatmapDefaults.lessLabel,
  moreLabel = activityHeatmapDefaults.moreLabel,
  cellHeight = activityHeatmapDefaults.cellHeight,
  gap = activityHeatmapDefaults.gap,
  surfaceColor = activityHeatmapDefaults.surfaceColor,
  textColor = activityHeatmapDefaults.textColor,
  mutedColor = activityHeatmapDefaults.mutedColor,
  lowColor = activityHeatmapDefaults.lowColor,
  highColor = activityHeatmapDefaults.highColor,
  cellRadius = activityHeatmapDefaults.cellRadius,
  borderRadius = activityHeatmapDefaults.borderRadius,
  className = "",
  style,
  ...props
}: ActivityHeatmapProps) {
  const rows = data.map((row) => ({ label: row.label, values: columns.map((_, index) => Math.max(0, row.values[index] || 0)) }));
  const all = rows.flatMap((row) => row.values);
  const low = Math.min(...all);
  const range = Math.max(...all) - low || 1;

  return (
    <figure
      {...props}
      className={`m-0 w-full max-w-2xl p-5 ${className}`}
      style={{ backgroundColor: surfaceColor, color: textColor, borderRadius, ...style }}
    >
      <div className="mb-3 flex flex-wrap items-center justify-between gap-x-6 gap-y-2">
        <figcaption className="font-semibold">{title}</figcaption>
        <p aria-hidden="true" className="flex items-center gap-2 text-xs" style={{ color: mutedColor }}>
          {lessLabel}
          <span className="h-2.5 w-20 rounded-full" style={{ backgroundImage: `linear-gradient(to right, ${lowColor}, ${highColor})` }} />
          {moreLabel}
        </p>
      </div>
      {/* Scrolls on its own when there are more columns than room. */}
      <div
        role="region"
        aria-label={title}
        tabIndex={0}
        className="overflow-x-auto rounded-md focus-visible:outline-2 focus-visible:outline-offset-2"
        style={{ outlineColor: highColor }}
      >
        <table className="w-full table-fixed border-separate text-xs" style={{ borderSpacing: gap, minWidth: 48 + columns.length * 32 }}>
          <thead>
            <tr style={{ color: mutedColor }}>
              <td className="w-10 p-0" />
              {columns.map((column, index) => (
                <th key={index} scope="col" className="truncate p-0 pb-1 font-medium">
                  {column}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {rows.map((row, rowIndex) => (
              <tr key={rowIndex}>
                <th scope="row" className="truncate p-0 pr-1 text-left font-medium" style={{ color: mutedColor }}>
                  {row.label}
                </th>
                {row.values.map((value, index) => (
                  <td
                    key={index}
                    title={`${row.label}, ${columns[index]}: ${formatNumber(value)} ${unit}`}
                    className="p-0 text-center font-medium tabular-nums"
                    style={{ ...cellColors(lowColor, highColor, (value - low) / range), height: cellHeight, borderRadius: cellRadius }}
                  >
                    <span className={showValues ? "" : "sr-only"}>{formatNumber(value, { compact: true })}</span>
                  </td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </figure>
  );
}
