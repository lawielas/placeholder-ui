import type { ComponentPropsWithoutRef } from "react";

/** A stat tile. `change` like "+12%"; set lowerIsBetter for things like churn. */
export type Stat = { label: string; value: string; change: string; lowerIsBetter: boolean };

export type Activity = { name: string; action: string; time: string };

export type DashboardOverviewConfig = {
  title: string;
  subtitle: string;
  stats: Stat[];
  chartTitle: string;
  chartData: { label: string; value: number }[];
  valuePrefix: string;
  activityTitle: string;
  activity: Activity[];
  showActivity: boolean;
  headingLevel: "h1" | "h2";
  backgroundColor: string;
  textColor: string;
  mutedColor: string;
  accentColor: string;
  borderColor: string;
  goodColor: string;
  badColor: string;
  borderRadius: number;
};

export const dashboardOverviewDefaults: DashboardOverviewConfig = {
  // @pui-defaults-start
  title: "Overview",
  subtitle: "Last 7 days",
  stats:
    [
    { label: "Revenue", value: "$48.2K", change: "+12.4%", lowerIsBetter: false },
    { label: "New customers", value: "1,284", change: "+8.1%", lowerIsBetter: false },
    { label: "Churn rate", value: "2.1%", change: "-0.4%", lowerIsBetter: true },
    { label: "Avg. order", value: "$86", change: "-1.2%", lowerIsBetter: false },
  ],
  chartTitle: "Revenue by day",
  chartData: [
    { label: "Mon", value: 5200 },
    { label: "Tue", value: 6100 },
    { label: "Wed", value: 5800 },
    { label: "Thu", value: 7400 },
    { label: "Fri", value: 8200 },
    { label: "Sat", value: 6900 },
    { label: "Sun", value: 8600 },
  ],
  valuePrefix: "$",
  activityTitle: "Recent activity",
  activity:
    [
    { name: "Ada Lovelace", action: "Upgraded to Pro", time: "2m ago" },
    { name: "Grace Hopper", action: "Invited 3 teammates", time: "18m ago" },
    { name: "Alan Turing", action: "Paid invoice #1042", time: "1h ago" },
    { name: "Katherine Johnson", action: "Created a workspace", time: "3h ago" },
  ],
  showActivity: true,
  headingLevel: "h2",
  backgroundColor: "#FFFFFF",
  textColor: "#1C1917",
  mutedColor: "#57534E",
  accentColor: "#6D28D9",
  borderColor: "#E7E5E4",
  goodColor: "#15803D",
  badColor: "#B91C1C",
  borderRadius: 12,
  // @pui-defaults-end
};


/** Stats with a label and a value (incomplete ones are skipped). */
function parseStats(source: Stat[]): Stat[] {
  return source.filter((stat) => stat.label.trim() && stat.value.trim()).slice(0, 4);
}

/** Bars with a label; negative values count as 0. */
function parseChart(source: { label: string; value: number }[]) {
  return source
    .filter((point) => point.label.trim())
    .slice(0, 14)
    .map((point) => ({ label: point.label, value: Number.isFinite(point.value) ? Math.max(0, point.value) : 0 }));
}

/** Entries with a name and an action (incomplete ones are skipped). */
function parseActivity(source: Activity[]) {
  return source.filter((entry) => entry.name.trim() && entry.action.trim()).slice(0, 6);
}

/** 8200 → "8.2K", for axis and value labels. */
function compact(value: number) {
  for (const [size, unit] of [[1e9, "B"], [1e6, "M"], [1e3, "K"]] as const) {
    if (Math.abs(value) >= size) return `${Number((value / size).toFixed(1))}${unit}`;
  }
  return String(Number(value.toFixed(1)));
}

/** A tidy axis maximum: 8600 → 10000, 7400 → 8000. */
function niceMax(value: number) {
  if (value <= 0) return 1;
  const step = 10 ** Math.floor(Math.log10(value));
  return Math.ceil(value / step) * step;
}

const initials = (name: string) =>
  name
    .split(/\s+/)
    .map((word) => word[0])
    .join("")
    .slice(0, 2)
    .toUpperCase();

type DashboardOverviewProps = Partial<DashboardOverviewConfig> & ComponentPropsWithoutRef<"section">;

/**
 * A dashboard overview: up to four stat tiles with their change, a bar chart
 * with a data table for screen readers, and a recent activity feed. It lays
 * out by its own width (container queries).
 */
export function DashboardOverview({
  title = dashboardOverviewDefaults.title,
  subtitle = dashboardOverviewDefaults.subtitle,
  stats = dashboardOverviewDefaults.stats,
  chartTitle = dashboardOverviewDefaults.chartTitle,
  chartData = dashboardOverviewDefaults.chartData,
  valuePrefix = dashboardOverviewDefaults.valuePrefix,
  activityTitle = dashboardOverviewDefaults.activityTitle,
  activity = dashboardOverviewDefaults.activity,
  showActivity = dashboardOverviewDefaults.showActivity,
  headingLevel = dashboardOverviewDefaults.headingLevel,
  backgroundColor = dashboardOverviewDefaults.backgroundColor,
  textColor = dashboardOverviewDefaults.textColor,
  mutedColor = dashboardOverviewDefaults.mutedColor,
  accentColor = dashboardOverviewDefaults.accentColor,
  borderColor = dashboardOverviewDefaults.borderColor,
  goodColor = dashboardOverviewDefaults.goodColor,
  badColor = dashboardOverviewDefaults.badColor,
  borderRadius = dashboardOverviewDefaults.borderRadius,
  className = "",
  style,
  ...props
}: DashboardOverviewProps) {
  const Heading = headingLevel;
  const SubHeading = headingLevel === "h1" ? "h2" : "h3";
  const tiles = parseStats(stats);
  const bars = parseChart(chartData);
  const feed = parseActivity(activity);
  const max = niceMax(Math.max(0, ...bars.map((bar) => bar.value)));
  const ticks = [max, max / 2, 0];
  const card = { borderColor, borderRadius };

  return (
    <section
      {...props}
      className={`@container w-full ${className}`}
      style={{ backgroundColor, color: textColor, ...style }}
    >
      <div className="mx-auto grid max-w-6xl grid-cols-1 gap-5 p-5 @3xl:p-8">
        <header className="flex flex-wrap items-end justify-between gap-2">
          <Heading className="min-w-0 text-2xl font-semibold tracking-tight [overflow-wrap:anywhere]">{title}</Heading>
          {subtitle && (
            <p className="text-sm" style={{ color: mutedColor }}>
              {subtitle}
            </p>
          )}
        </header>

        {tiles.length > 0 && (
          <dl className="grid grid-cols-1 gap-3 @md:grid-cols-2 @4xl:grid-cols-4">
            {tiles.map((tile) => {
              const direction = /^\+/.test(tile.change) ? "up" : /^[-−]/.test(tile.change) ? "down" : null;
              const good = direction === null ? null : (direction === "up") !== tile.lowerIsBetter;
              return (
                <div key={tile.label} className="flex flex-col gap-1 border p-4" style={card}>
                  <dt className="text-sm" style={{ color: mutedColor }}>
                    {tile.label}
                  </dt>
                  <dd className="flex flex-wrap items-baseline justify-between gap-2">
                    <span className="text-2xl font-semibold tracking-tight tabular-nums">{tile.value}</span>
                    {tile.change && (
                      <span
                        className="inline-flex items-center gap-1 text-sm font-medium tabular-nums"
                        style={{ color: good === null ? mutedColor : good ? goodColor : badColor }}
                      >
                        {direction && <span aria-hidden="true">{direction === "up" ? "↑" : "↓"}</span>}
                        <span className="sr-only">{direction === "up" ? "Up " : direction === "down" ? "Down " : "Change "}</span>
                        {tile.change.replace(/^[+\-−]/, "")}
                        {good !== null && <span className="sr-only">{good ? ", an improvement" : ", a decline"}</span>}
                      </span>
                    )}
                  </dd>
                </div>
              );
            })}
          </dl>
        )}

        <div className={`grid grid-cols-1 gap-5 ${showActivity && feed.length > 0 ? "@4xl:grid-cols-[minmax(0,1.6fr)_minmax(0,1fr)]" : ""}`}>
          <figure className="m-0 flex flex-col gap-4 border p-5" style={card}>
            <figcaption>
              <SubHeading className="text-base font-semibold [overflow-wrap:anywhere]">{chartTitle}</SubHeading>
            </figcaption>

            {/* The bars are a picture of the table below, which screen readers read instead. */}
            <div aria-hidden="true" className="relative h-56 pl-10">
              {ticks.map((tick) => (
                <div
                  key={tick}
                  className="absolute right-0 left-10 flex items-center border-t"
                  style={{ bottom: `${(tick / max) * 100}%`, borderColor }}
                >
                  <span className="absolute -left-10 w-8 -translate-y-1/2 text-right text-xs tabular-nums" style={{ color: mutedColor }}>
                    {compact(tick)}
                  </span>
                </div>
              ))}
              <div className="absolute inset-0 left-10 flex items-end justify-around gap-0.5">
                {bars.map((bar, index) => (
                  <div key={`${bar.label}-${index}`} className="group relative flex h-full flex-1 items-end justify-center">
                    <div
                      className="w-full max-w-6 rounded-t-[4px]"
                      style={{ height: `${(bar.value / max) * 100}%`, backgroundColor: accentColor }}
                    />
                    <span
                      className="pointer-events-none absolute rounded-md px-2 py-1 text-xs font-medium whitespace-nowrap opacity-0 shadow-md transition-opacity group-hover:opacity-100"
                      style={{ backgroundColor: textColor, color: backgroundColor, bottom: `calc(${(bar.value / max) * 100}% + 6px)` }}
                    >
                      {valuePrefix}
                      {compact(bar.value)}
                    </span>
                  </div>
                ))}
              </div>
            </div>
            <div aria-hidden="true" className="flex justify-around gap-0.5 pl-10 text-xs" style={{ color: mutedColor }}>
              {bars.map((bar, index) => (
                <span key={`${bar.label}-${index}`} className="flex-1 truncate text-center">
                  {bar.label}
                </span>
              ))}
            </div>

            {/* On a wrapper: a table ignores sr-only's width and would widen the page. */}
            <div className="sr-only">
            <table>
              <caption>{chartTitle}</caption>
              <thead>
                <tr>
                  <th scope="col">Label</th>
                  <th scope="col">Value</th>
                </tr>
              </thead>
              <tbody>
                {bars.map((bar, index) => (
                  <tr key={`${bar.label}-${index}`}>
                    <th scope="row">{bar.label}</th>
                    <td>
                      {valuePrefix}
                      {bar.value.toLocaleString("en-US")}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
            </div>
          </figure>

          {showActivity && feed.length > 0 && (
            <section aria-label={activityTitle} className="flex flex-col gap-4 border p-5" style={card}>
              <SubHeading className="text-base font-semibold">
                {activityTitle}
              </SubHeading>
              <ul className="flex flex-col gap-4">
                {feed.map((item, index) => (
                  <li key={`${item.name}-${index}`} className="flex items-start gap-3">
                    <span
                      aria-hidden="true"
                      className="grid size-9 shrink-0 place-items-center rounded-full text-xs font-semibold"
                      style={{ backgroundColor: `${accentColor}1F`, color: textColor }}
                    >
                      {initials(item.name)}
                    </span>
                    <span className="min-w-0 flex-1 text-sm">
                      <span className="block font-medium">{item.name}</span>
                      <span className="block" style={{ color: mutedColor }}>
                        {item.action}
                      </span>
                    </span>
                    {item.time && (
                      <span className="shrink-0 text-xs" style={{ color: mutedColor }}>
                        {item.time}
                      </span>
                    )}
                  </li>
                ))}
              </ul>
            </section>
          )}
        </div>
      </div>
    </section>
  );
}
