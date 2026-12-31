"use client";

import {
  useRef,
  type ComponentPropsWithoutRef,
  type CSSProperties,
  type PointerEvent,
  type ReactNode,
} from "react";

export type DockConfig = {
  /** Each icon is one SVG path on a 24×24 grid (Lucide, ISC license). */
  items: { label: string; icon: string }[];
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
  items: [
    { label: "Home", icon: "M15 21v-8a1 1 0 0 0-1-1h-4a1 1 0 0 0-1 1v8M3 10a2 2 0 0 1 .709-1.528l7-6a2 2 0 0 1 2.582 0l7 6A2 2 0 0 1 21 10v9a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z" },
    { label: "Search", icon: "M21 21l-4.34-4.34M3 11a8 8 0 1 0 16 0a8 8 0 1 0 -16 0Z" },
    { label: "Inbox", icon: "M22 12L16 12L14 15L10 15L8 12L2 12M5.45 5.11 2 12v6a2 2 0 0 0 2 2h16a2 2 0 0 0 2-2v-6l-3.45-6.89A2 2 0 0 0 16.76 4H7.24a2 2 0 0 0-1.79 1.11" },
    { label: "Calendar", icon: "M8 2v3M16 2v3M5 3h14a2 2 0 0 1 2 2v14a2 2 0 0 1 -2 2h-14a2 2 0 0 1 -2 -2v-14a2 2 0 0 1 2 -2ZM3 9h18" },
    { label: "Music", icon: "M3 14h3a2 2 0 0 1 2 2v3a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-7a9 9 0 0 1 18 0v7a2 2 0 0 1-2 2h-1a2 2 0 0 1-2-2v-3a2 2 0 0 1 2-2h3" },
    { label: "Settings", icon: "M9.671 4.136a2.34 2.34 0 0 1 4.659 0 2.34 2.34 0 0 0 3.319 1.915 2.34 2.34 0 0 1 2.33 4.033 2.34 2.34 0 0 0 0 3.831 2.34 2.34 0 0 1-2.33 4.033 2.34 2.34 0 0 0-3.319 1.915 2.34 2.34 0 0 1-4.659 0 2.34 2.34 0 0 0-3.32-1.915 2.34 2.34 0 0 1-2.33-4.033 2.34 2.34 0 0 0 0-3.831A2.34 2.34 0 0 1 6.35 6.051a2.34 2.34 0 0 0 3.319-1.915M9 12a3 3 0 1 0 6 0a3 3 0 1 0 -6 0Z" },
  ],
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

export type DockItem = { label: string; href: string; icon: ReactNode };

type DockProps = Partial<DockConfig> &
  ComponentPropsWithoutRef<"nav"> & {
    /** Real links (and icons) for your app. Falls back to `items`. */
    links?: DockItem[];
  };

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
    items.map((item) => ({ label: item.label.trim(), href: "#", icon: <DockIcon d={item.icon} /> }));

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
    }
  }

  return (
    <nav
      {...props}
      aria-label="Dock"
      className={`inline-flex max-w-full min-w-0 ${className}`}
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
        className="flex min-w-0 touch-pan-y items-end gap-2 border p-2 shadow-xl"
        style={{
          backgroundColor: `color-mix(in srgb, ${backgroundColor} 80%, transparent)`,
          borderColor: "rgb(0 0 0 / 0.08)",
          borderRadius,
          backdropFilter: "blur(12px)",
          WebkitBackdropFilter: "blur(12px)",
        }}
      >
        {entries.map((entry, index) => (
          <li
            key={`${entry.label}-${index}`}
            className="group/dock relative flex min-w-0"
          >
            <a
              href={entry.href}
              aria-label={entry.label}
              data-dock-icon=""
              // Square, and free to shrink so a full dock still fits a phone.
              className="grid aspect-square min-w-0 place-items-center shadow-sm transition-[width] duration-150 ease-out focus-visible:outline-2 focus-visible:outline-offset-2 motion-reduce:transition-none"
              style={
                {
                  width: baseSize,
                  borderRadius: borderRadius * 0.6,
                  backgroundColor: iconBackground,
                  color: iconColor,
                  outlineColor: iconColor,
                } as CSSProperties
              }
            >
              {entry.icon}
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

function DockIcon({ d }: { d: string }) {
  return (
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
      <path d={d} />
    </svg>
  );
}
