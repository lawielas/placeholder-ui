"use client";

import { useEffect, useId, useRef, useState, type ComponentPropsWithoutRef, type CSSProperties } from "react";

import { safeHref } from "../../shared/parts/safe-href";

export type HoverCardConfig = {
  leadText: string;
  name: string;
  handle: string;
  href: string;
  bio: string;
  following: string;
  followers: string;
  openDelay: number;
  closeDelay: number;
  side: "bottom" | "top";
  surfaceColor: string;
  textColor: string;
  mutedColor: string;
  linkColor: string;
  avatarColor: string;
  onAvatarColor: string;
  borderColor: string;
  borderRadius: number;
};

export const hoverCardDefaults: HoverCardConfig = {
  // @pui-defaults-start
  leadText: "Designed and built by",
  name: "Amara Okafor",
  handle: "amara",
  href: "#",
  bio: "Design engineer. Making interfaces that work for everyone, one focus ring at a time.",
  following: "312",
  followers: "18.4k",
  openDelay: 400,
  closeDelay: 250,
  side: "bottom",
  surfaceColor: "#FFFFFF",
  textColor: "#111827",
  mutedColor: "#4B5563",
  linkColor: "#1D4ED8",
  avatarColor: "#F59E0B",
  onAvatarColor: "#1F2937",
  borderColor: "#E5E7EB",
  borderRadius: 16,
  // @pui-defaults-end
};

type HoverCardProps = Partial<HoverCardConfig> & ComponentPropsWithoutRef<"p"> & {
  /** Shown on load; it hides on Escape or once the pointer or focus leaves. */
  startOpen?: boolean;
};

function initials(name: string) {
  return name
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((word) => word[0]!.toUpperCase())
    .join("");
}

/**
 * A profile link that shows a preview card on hover or keyboard focus, after
 * a short delay. The card stays while the pointer is over it, Escape hides
 * it, and screen readers hear its text as the link's description. It holds
 * no buttons or links, so nothing in it is out of reach of the keyboard.
 */
export function HoverCard({
  leadText = hoverCardDefaults.leadText,
  name = hoverCardDefaults.name,
  handle = hoverCardDefaults.handle,
  href = hoverCardDefaults.href,
  bio = hoverCardDefaults.bio,
  following = hoverCardDefaults.following,
  followers = hoverCardDefaults.followers,
  openDelay = hoverCardDefaults.openDelay,
  closeDelay = hoverCardDefaults.closeDelay,
  side = hoverCardDefaults.side,
  startOpen = false,
  surfaceColor = hoverCardDefaults.surfaceColor,
  textColor = hoverCardDefaults.textColor,
  mutedColor = hoverCardDefaults.mutedColor,
  linkColor = hoverCardDefaults.linkColor,
  avatarColor = hoverCardDefaults.avatarColor,
  onAvatarColor = hoverCardDefaults.onAvatarColor,
  borderColor = hoverCardDefaults.borderColor,
  borderRadius = hoverCardDefaults.borderRadius,
  className = "",
  style,
  ...props
}: HoverCardProps) {
  const id = useId();
  const timer = useRef<ReturnType<typeof setTimeout>>(undefined);
  const [open, setOpen] = useState(startOpen);

  const later = (value: boolean, delay: number) => {
    clearTimeout(timer.current);
    timer.current = setTimeout(() => setOpen(value), delay);
  };
  useEffect(() => () => clearTimeout(timer.current), []);

  // Escape hides it, wherever focus is (WCAG 1.4.13: dismissible).
  useEffect(() => {
    if (!open) return;
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        clearTimeout(timer.current);
        setOpen(false);
      }
    };
    document.addEventListener("keydown", onKeyDown);
    return () => document.removeEventListener("keydown", onKeyDown);
  }, [open]);

  return (
    <p {...props} className={`text-sm ${className}`} style={{ color: textColor, ...style }}>
      {leadText}{" "}
      <span
        className="relative inline-block"
        onPointerEnter={(event) => event.pointerType === "mouse" && later(true, openDelay)}
        onPointerLeave={(event) => event.pointerType === "mouse" && later(false, closeDelay)}
      >
        <a
          href={safeHref(href)}
          aria-describedby={`${id}-card`}
          onFocus={() => later(true, openDelay)}
          onBlur={() => later(false, 0)}
          className="rounded-sm font-semibold underline decoration-2 underline-offset-4 focus-visible:outline-2 focus-visible:outline-offset-2"
          style={{ color: linkColor, outlineColor: linkColor, textDecorationColor: `color-mix(in srgb, ${linkColor} 35%, transparent)` }}
        >
          @{handle}
        </a>
        {/* Always in the page (hidden when closed) so it can describe the link.
            The padding bridges the gap, so the pointer can move onto it. */}
        <span
          id={`${id}-card`}
          role="tooltip"
          hidden={!open}
          className={`absolute left-1/2 z-50 w-72 -translate-x-1/2 ${side === "bottom" ? "top-full pt-2" : "bottom-full pb-2"}`}
        >
          <span
            className={`block border p-4 text-left shadow-xl transition-[opacity,translate] duration-200 starting:opacity-0 ${side === "bottom" ? "starting:-translate-y-1" : "starting:translate-y-1"} motion-reduce:transition-none`}
            style={{ backgroundColor: surfaceColor, borderColor, borderRadius, color: textColor } as CSSProperties}
          >
            <span className="flex items-center gap-3">
              <span
                aria-hidden="true"
                className="grid size-12 shrink-0 place-items-center rounded-full text-base font-bold"
                style={{ backgroundColor: avatarColor, color: onAvatarColor }}
              >
                {initials(name)}
              </span>
              <span className="min-w-0">
                <span className="block truncate font-semibold">{name}</span>
                <span className="block truncate text-sm" style={{ color: mutedColor }}>
                  @{handle}
                </span>
              </span>
            </span>
            {bio && <span className="mt-3 block text-sm leading-relaxed">{bio}</span>}
            {(following || followers) && (
              <span className="mt-3 flex gap-4 text-sm" style={{ color: mutedColor }}>
                {following && (
                  <span>
                    <strong className="font-semibold" style={{ color: textColor }}>
                      {following}
                    </strong>{" "}
                    following
                  </span>
                )}
                {followers && (
                  <span>
                    <strong className="font-semibold" style={{ color: textColor }}>
                      {followers}
                    </strong>{" "}
                    followers
                  </span>
                )}
              </span>
            )}
          </span>
        </span>
      </span>
    </p>
  );
}
