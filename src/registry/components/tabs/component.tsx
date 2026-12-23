"use client";

import {
  useId,
  useLayoutEffect,
  useRef,
  useState,
  type ComponentPropsWithoutRef,
  type KeyboardEvent,
  type ReactNode,
} from "react";

export type TabsConfig = {
  labels: string[];
  variant: "underline" | "pills" | "segmented";
  accentColor: string;
  textColor: string;
  mutedColor: string;
  trackColor: string;
  fontSize: number;
  borderRadius: number;
  animate: boolean;
};

export const tabsDefaults: TabsConfig = {
  // @pui-defaults-start
  labels: ["Overview", "Features", "Pricing", "FAQ"],
  variant: "underline",
  accentColor: "#6D28D9",
  textColor: "#0C0A09",
  mutedColor: "#6B6866",
  trackColor: "#F5F5F4",
  fontSize: 14,
  borderRadius: 8,
  animate: true,
  // @pui-defaults-end
};

export type TabItem = { label: string; content: ReactNode };

type TabsProps = Partial<TabsConfig> &
  Omit<ComponentPropsWithoutRef<"div">, "onChange"> & {
    /** Real tab content for your app. Falls back to `labels` (comma-separated). */
    items?: TabItem[];
    defaultIndex?: number;
    onChange?: (index: number) => void;
  };

/**
 * Accessible tabs (WAI-ARIA tabs pattern): arrow keys, Home and End move
 * between tabs, only the active tab is in the Tab order, and each panel is
 * labelled by its tab.
 */
export function Tabs({
  labels = tabsDefaults.labels,
  variant = tabsDefaults.variant,
  accentColor = tabsDefaults.accentColor,
  textColor = tabsDefaults.textColor,
  mutedColor = tabsDefaults.mutedColor,
  trackColor = tabsDefaults.trackColor,
  fontSize = tabsDefaults.fontSize,
  borderRadius = tabsDefaults.borderRadius,
  animate = tabsDefaults.animate,
  items,
  defaultIndex = 0,
  onChange,
  className = "",
  style,
  ...props
}: TabsProps) {
  const baseId = useId();
  const tabs: TabItem[] =
    items ??
    labels
      .map((label) => label.trim())
      .filter(Boolean)
      .map((label) => ({ label, content: `Content for ${label}.` }));

  const [active, setActive] = useState(Math.min(defaultIndex, tabs.length - 1));
  const tabRefs = useRef<(HTMLButtonElement | null)[]>([]);
  const indicatorRef = useRef<HTMLSpanElement>(null);

  // Move the indicator by writing styles directly: no extra re-render.
  useLayoutEffect(() => {
    const tab = tabRefs.current[active];
    const indicator = indicatorRef.current;
    if (!tab || !indicator) return;

    const place = () => {
      indicator.style.width = `${tab.offsetWidth}px`;
      indicator.style.transform = `translateX(${tab.offsetLeft}px)`;
      indicator.style.opacity = "1";
    };
    place();

    if (typeof ResizeObserver === "undefined") return;
    const observer = new ResizeObserver(place);
    observer.observe(tab);
    return () => observer.disconnect();
  }, [active, tabs.length, variant, fontSize]);

  function select(index: number) {
    setActive(index);
    tabRefs.current[index]?.focus();
    onChange?.(index);
  }

  function onKeyDown(event: KeyboardEvent) {
    const last = tabs.length - 1;
    const next =
      event.key === "ArrowRight" ? (active === last ? 0 : active + 1)
      : event.key === "ArrowLeft" ? (active === 0 ? last : active - 1)
      : event.key === "Home" ? 0
      : event.key === "End" ? last
      : null;

    if (next === null) return;
    event.preventDefault();
    select(next);
  }

  const isUnderline = variant === "underline";
  const isSegmented = variant === "segmented";

  return (
    <div {...props} className={`w-full max-w-xl ${className}`} style={{ fontSize, ...style }}>
      <div
        role="tablist"
        aria-orientation="horizontal"
        onKeyDown={onKeyDown}
        className={`relative flex overflow-x-auto [scrollbar-width:none] ${isUnderline ? "gap-1 border-b" : "gap-1 p-1"}`}
        style={{
          borderColor: isUnderline ? `color-mix(in srgb, ${mutedColor} 25%, transparent)` : undefined,
          backgroundColor: isSegmented ? trackColor : undefined,
          borderRadius: isUnderline ? undefined : borderRadius + 4,
        }}
      >
        <span
          ref={indicatorRef}
          aria-hidden="true"
          className={`pointer-events-none absolute left-0 opacity-0 ${
            animate ? "transition-[transform,width] duration-300 ease-out motion-reduce:transition-none" : ""
          } ${isUnderline ? "bottom-0 h-0.5" : "top-1 bottom-1 shadow-sm"}`}
          style={{
            backgroundColor: isSegmented ? "#FFFFFF" : accentColor,
            borderRadius: isUnderline ? 2 : borderRadius,
          }}
        />

        {tabs.map((tab, index) => {
          const selected = index === active;
          return (
            <button
              key={`${tab.label}-${index}`}
              ref={(element) => {
                tabRefs.current[index] = element;
              }}
              type="button"
              role="tab"
              id={`${baseId}-tab-${index}`}
              aria-selected={selected}
              aria-controls={`${baseId}-panel-${index}`}
              tabIndex={selected ? 0 : -1}
              onClick={() => select(index)}
              className={`relative z-10 shrink-0 cursor-pointer font-medium whitespace-nowrap transition-colors focus-visible:outline-2 focus-visible:-outline-offset-2 ${
                isUnderline ? "px-3 pt-2 pb-3" : "px-3.5 py-1.5"
              }`}
              style={{
                color: selected
                  ? variant === "pills" ? "#FFFFFF" : textColor
                  : mutedColor,
                borderRadius,
                outlineColor: accentColor,
              }}
            >
              {tab.label}
            </button>
          );
        })}
      </div>

      {tabs.map((tab, index) => (
        <div
          key={`${tab.label}-${index}`}
          role="tabpanel"
          id={`${baseId}-panel-${index}`}
          aria-labelledby={`${baseId}-tab-${index}`}
          hidden={index !== active}
          tabIndex={0}
          className="rounded-md pt-4 focus-visible:outline-2 focus-visible:outline-offset-2"
          style={{ color: textColor, outlineColor: accentColor }}
        >
          {tab.content}
        </div>
      ))}
    </div>
  );
}
