"use client";

import {
  useRef,
  type ComponentPropsWithoutRef,
  type CSSProperties,
  type PointerEvent,
  type ReactNode,
} from "react";

export type DockConfig = {
  items: string;
  baseSize: number;
  magnification: number;
  reach: number;
  backgroundColor: string;
  iconBackground: string;
  iconColor: string;
  labelBackground: string;
  labelColor: string;
  borderRadius: number;
};

export const dockDefaults: DockConfig = {
  // @pui-defaults-start
  items: "Home, Search, Inbox, Calendar, Music, Settings",
  baseSize: 44,
  magnification: 165,
  reach: 140,
  backgroundColor: "#FFFFFF",
  iconBackground: "#F5F5F4",
  iconColor: "#292524",
  labelBackground: "#1C1917",
  labelColor: "#FAFAF9",
  borderRadius: 20,
  // @pui-defaults-end
};

export type DockItem = { label: string; href: string; icon?: ReactNode };

type DockProps = Partial<DockConfig> &
  ComponentPropsWithoutRef<"nav"> & {
    /** Real links (and icons) for your app. Falls back to `items` (comma-separated). */
    links?: DockItem[];
  };

// Generic icons used in order when no custom icon is given.
const ICONS = [
  "M3 10.5 12 3l9 7.5V20a1 1 0 0 1-1 1h-5v-6H9v6H4a1 1 0 0 1-1-1z",
  "M11 4a7 7 0 1 0 0 14 7 7 0 0 0 0-14zM21 21l-4.3-4.3",
  "M4 5h16v14H4zM4 7l8 6 8-6",
  "M7 3v3M17 3v3M4 8h16M5 5h14v15H5z",
  "M9 18V6l11-2v12M9 18a3 3 0 1 1-6 0 3 3 0 0 1 6 0zM20 16a3 3 0 1 1-6 0 3 3 0 0 1 6 0z",
  "M12 15a3 3 0 1 0 0-6 3 3 0 0 0 0 6zM19.4 15a1.7 1.7 0 0 0 .3 1.8l.1.1a2 2 0 1 1-2.8 2.8l-.1-.1a1.7 1.7 0 0 0-2.9 1.2V21a2 2 0 1 1-4 0v-.1a1.7 1.7 0 0 0-2.9-1.2l-.1.1a2 2 0 1 1-2.8-2.8l.1-.1a1.7 1.7 0 0 0-1.2-2.9H3a2 2 0 1 1 0-4h.1a1.7 1.7 0 0 0 1.2-2.9l-.1-.1a2 2 0 1 1 2.8-2.8l.1.1a1.7 1.7 0 0 0 2.9-1.2V3a2 2 0 1 1 4 0v.1a1.7 1.7 0 0 0 2.9 1.2l.1-.1a2 2 0 1 1 2.8 2.8l-.1.1a1.7 1.7 0 0 0 1.2 2.9H21a2 2 0 1 1 0 4h-.1a1.7 1.7 0 0 0-1.5 1z",
  "M20 21a8 8 0 1 0-16 0M12 13a4 4 0 1 0 0-8 4 4 0 0 0 0 8z",
  "M12 21s-7-4.4-9-9a5 5 0 0 1 9-3 5 5 0 0 1 9 3c-2 4.6-9 9-9 9z",
];

/**
 * A dock whose icons grow as the pointer passes over them. Sizes are written
 * straight to the DOM, so moving never re-renders. Keyboard focus shows each
 * label; magnification is off with reduced motion.
 */
export function Dock({
  items = dockDefaults.items,
  baseSize = dockDefaults.baseSize,
  magnification = dockDefaults.magnification,
  reach = dockDefaults.reach,
  backgroundColor = dockDefaults.backgroundColor,
  iconBackground = dockDefaults.iconBackground,
  iconColor = dockDefaults.iconColor,
  labelBackground = dockDefaults.labelBackground,
  labelColor = dockDefaults.labelColor,
  borderRadius = dockDefaults.borderRadius,
  links,
  className = "",
  style,
  ...props
}: DockProps) {
  const listRef = useRef<HTMLUListElement>(null);
  const entries: DockItem[] =
    links ??
    items
      .split(",")
      .map((label) => label.trim())
      .filter(Boolean)
      .map((label) => ({ label, href: "#" }));

  function resize(pointerX: number | null) {
    const list = listRef.current;
    if (!list) return;
    const reduced = window.matchMedia?.(
      "(prefers-reduced-motion: reduce)",
    ).matches;
    for (const icon of list.querySelectorAll<HTMLElement>("[data-dock-icon]")) {
      let size = baseSize;
      if (pointerX !== null && !reduced) {
        const rect = icon.getBoundingClientRect();
        const distance = Math.abs(pointerX - (rect.left + rect.width / 2));
        const pull = Math.max(0, 1 - distance / reach);
        // Smooth falloff: neighbours grow a little, the hovered icon the most.
        size =
          baseSize *
          (1 + (magnification / 100 - 1) * Math.sin((pull * Math.PI) / 2));
      }
      icon.style.width = `${size}px`;
      icon.style.height = `${size}px`;
    }
  }

  return (
    <nav
      {...props}
      aria-label="Dock"
      className={`inline-flex ${className}`}
      style={{ ...style }}
    >
      <ul
        ref={listRef}
        onPointerMove={(event: PointerEvent<HTMLUListElement>) =>
          resize(event.clientX)
        }
        onPointerLeave={() => resize(null)}
        // Touch: slide a finger along the dock to magnify; lift to settle.
        onPointerDown={(event: PointerEvent<HTMLUListElement>) =>
          resize(event.clientX)
        }
        onPointerUp={(event: PointerEvent<HTMLUListElement>) => {
          if (event.pointerType !== "mouse") resize(null);
        }}
        onPointerCancel={() => resize(null)}
        className="flex touch-pan-y items-end gap-2 border p-2 shadow-xl"
        style={{
          backgroundColor: `color-mix(in srgb, ${backgroundColor} 80%, transparent)`,
          borderColor: "rgb(0 0 0 / 0.08)",
          borderRadius,
          backdropFilter: "blur(12px)",
          WebkitBackdropFilter: "blur(12px)",
          minHeight: baseSize + 16,
        }}
      >
        {entries.map((entry, index) => (
          <li
            key={`${entry.label}-${index}`}
            className="group/dock relative flex"
          >
            <a
              href={entry.href}
              aria-label={entry.label}
              data-dock-icon=""
              className="grid place-items-center shadow-sm transition-[width,height] duration-150 ease-out focus-visible:outline-2 focus-visible:outline-offset-2 motion-reduce:transition-none"
              style={
                {
                  width: baseSize,
                  height: baseSize,
                  borderRadius: borderRadius * 0.6,
                  backgroundColor: iconBackground,
                  color: iconColor,
                  outlineColor: iconColor,
                } as CSSProperties
              }
            >
              {entry.icon ?? (
                <svg
                  viewBox="0 0 24 24"
                  aria-hidden="true"
                  className="size-[52%]"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="1.8"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                >
                  <path d={ICONS[index % ICONS.length]} />
                </svg>
              )}
            </a>
            <span
              aria-hidden="true"
              className="pointer-events-none absolute bottom-full left-1/2 mb-3 -translate-x-1/2 rounded-md px-2 py-1 text-xs font-medium whitespace-nowrap opacity-0 shadow transition-opacity group-hover/dock:opacity-100 group-has-[:focus-visible]/dock:opacity-100"
              style={{ backgroundColor: labelBackground, color: labelColor }}
            >
              {entry.label}
            </span>
          </li>
        ))}
      </ul>
    </nav>
  );
}
