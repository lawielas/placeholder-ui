"use client";

import { useEffect, useRef, useState, type ComponentPropsWithoutRef } from "react";

export type NotificationBellConfig = {
  label: string;
  count: number;
  maxCount: number;
  ring: boolean;
  size: number;
  iconColor: string;
  backgroundColor: string;
  borderColor: string;
  badgeColor: string;
  badgeTextColor: string;
};

export const notificationBellDefaults: NotificationBellConfig = {
  // @pui-defaults-start
  label: "Notifications",
  count: 3,
  maxCount: 99,
  ring: true,
  size: 44,
  iconColor: "#1C1917",
  backgroundColor: "#FFFFFF",
  borderColor: "#D6D3D1",
  badgeColor: "#DC2626",
  badgeTextColor: "#FFFFFF",
  // @pui-defaults-end
};

type NotificationBellProps = Partial<NotificationBellConfig> & ComponentPropsWithoutRef<"button">;

/**
 * A bell button with an unread badge. Its name always includes the count
 * ("Notifications, 3 unread"). When the count goes up the bell rings and a
 * polite live region says how many are new; the ring is skipped with
 * reduced motion. Pass the count as a prop and handle onClick yourself.
 */
export function NotificationBell({
  label = notificationBellDefaults.label,
  count = notificationBellDefaults.count,
  maxCount = notificationBellDefaults.maxCount,
  ring = notificationBellDefaults.ring,
  size = notificationBellDefaults.size,
  iconColor = notificationBellDefaults.iconColor,
  backgroundColor = notificationBellDefaults.backgroundColor,
  borderColor = notificationBellDefaults.borderColor,
  badgeColor = notificationBellDefaults.badgeColor,
  badgeTextColor = notificationBellDefaults.badgeTextColor,
  className = "",
  style,
  type = "button",
  ...props
}: NotificationBellProps) {
  const bellRef = useRef<SVGSVGElement>(null);
  const badgeRef = useRef<HTMLSpanElement>(null);
  const [previous, setPrevious] = useState(count);
  const [announcement, setAnnouncement] = useState("");

  // Announce increases ("adjust state during render": no extra effect pass).
  if (count !== previous) {
    setPrevious(count);
    const added = count - previous;
    setAnnouncement(added > 0 ? `${added} new ${added === 1 ? "notification" : "notifications"}` : "");
  }

  // Ring and pop when the count goes up (and once on load if there are unread).
  const lastRung = useRef(0);
  useEffect(() => {
    if (!ring || count <= lastRung.current) {
      lastRung.current = count;
      return;
    }
    lastRung.current = count;
    if (window.matchMedia?.("(prefers-reduced-motion: reduce)").matches) return;
    bellRef.current?.animate?.(
      [
        { transform: "rotate(0)" },
        { transform: "rotate(16deg)" },
        { transform: "rotate(-14deg)" },
        { transform: "rotate(10deg)" },
        { transform: "rotate(-6deg)" },
        { transform: "rotate(2deg)" },
        { transform: "rotate(0)" },
      ],
      { duration: 800, easing: "ease-in-out" },
    );
    badgeRef.current?.animate?.([{ transform: "scale(0.4)" }, { transform: "scale(1.2)" }, { transform: "scale(1)" }], {
      duration: 400,
      easing: "cubic-bezier(0.34, 1.56, 0.64, 1)",
    });
  }, [count, ring]);

  const shown = count > maxCount ? `${maxCount}+` : String(count);
  const name = count > 0 ? `${label}, ${count} unread` : `${label}, no unread`;

  return (
    <>
      <button
        {...props}
        type={type}
        aria-label={name}
        className={`relative inline-grid cursor-pointer place-items-center rounded-full border transition-colors hover:brightness-95 focus-visible:outline-2 focus-visible:outline-offset-2 ${className}`}
        style={{ width: size, height: size, backgroundColor, borderColor, color: iconColor, outlineColor: iconColor, ...style }}
      >
        <svg
          ref={bellRef}
          viewBox="0 0 24 24"
          width={size * 0.5}
          height={size * 0.5}
          aria-hidden="true"
          fill="none"
          stroke="currentColor"
          strokeWidth="2"
          strokeLinecap="round"
          strokeLinejoin="round"
          style={{ transformOrigin: "50% 8%" }}
        >
          <path d="M6 9a6 6 0 1 1 12 0c0 6 2.5 8 2.5 8h-17S6 15 6 9" />
          <path d="M10 20.5a2.2 2.2 0 0 0 4 0" />
        </svg>
        {count > 0 && (
          <span
            ref={badgeRef}
            aria-hidden="true"
            className="absolute -top-1 -right-1 grid h-5 min-w-5 place-items-center rounded-full px-1.5 text-[11px] leading-none font-bold tabular-nums ring-2"
            style={{ backgroundColor: badgeColor, color: badgeTextColor, ["--tw-ring-color" as string]: backgroundColor }}
          >
            {shown}
          </span>
        )}
      </button>
      <span aria-live="polite" className="sr-only">
        {announcement}
      </span>
    </>
  );
}
