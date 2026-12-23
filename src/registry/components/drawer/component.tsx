"use client";

import {
  useEffect,
  useId,
  useRef,
  type ComponentPropsWithoutRef,
  type CSSProperties,
  type KeyboardEvent,
  type PointerEvent,
  type ReactNode,
} from "react";

import { Icon } from "../../shared/parts/icon";
import { safeHref } from "../../shared/parts/safe-href";

export type DrawerLink = { icon: string; label: string; href: string };

export type DrawerConfig = {
  triggerLabel: string;
  title: string;
  description: string;
  links: DrawerLink[];
  primaryLabel: string;
  secondaryLabel: string;
  side: "right" | "left" | "bottom" | "top";
  draggable: boolean;
  size: number;
  surfaceColor: string;
  textColor: string;
  mutedColor: string;
  accentColor: string;
  onAccentColor: string;
  borderColor: string;
  backdropOpacity: number;
  backdropBlur: number;
  borderRadius: number;
};

export const drawerDefaults: DrawerConfig = {
  // @pui-defaults-start
  triggerLabel: "Open menu",
  title: "Your workspace",
  description: "Jump to a page or start something new.",
  links: [
    { icon: "M15 21v-8a1 1 0 0 0-1-1h-4a1 1 0 0 0-1 1v8M3 10a2 2 0 0 1 .709-1.528l7-5.999a2 2 0 0 1 2.582 0l7 5.999A2 2 0 0 1 21 10v9a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z", label: "Home", href: "#" },
    { icon: "M22 12h-6l-2 3h-4l-2-3H2M5.45 5.11 2 12v6a2 2 0 0 0 2 2h16a2 2 0 0 0 2-2v-6l-3.45-6.89A2 2 0 0 0 16.76 4H7.24a2 2 0 0 0-1.79 1.11", label: "Inbox", href: "#" },
    { icon: "M3 3v16a2 2 0 0 0 2 2h16M18 17V9M13 17V5M8 17v-3", label: "Reports", href: "#" },
    { icon: "M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2M9 3a4 4 0 1 0 0 8 4 4 0 0 0 0-8M22 21v-2a4 4 0 0 0-3-3.87M16 3.13a4 4 0 0 1 0 7.75", label: "Team", href: "#" },
    { icon: "M12 15a3 3 0 1 0 0-6 3 3 0 0 0 0 6M19.4 15a1.65 1.65 0 0 0 .33 1.82l.06.06a2 2 0 1 1-2.83 2.83l-.06-.06a1.65 1.65 0 0 0-1.82-.33 1.65 1.65 0 0 0-1 1.51V21a2 2 0 1 1-4 0v-.09A1.65 1.65 0 0 0 9 19.4a1.65 1.65 0 0 0-1.82.33l-.06.06a2 2 0 1 1-2.83-2.83l.06-.06a1.65 1.65 0 0 0 .33-1.82 1.65 1.65 0 0 0-1.51-1H3a2 2 0 1 1 0-4h.09A1.65 1.65 0 0 0 4.6 9a1.65 1.65 0 0 0-.33-1.82l-.06-.06a2 2 0 1 1 2.83-2.83l.06.06a1.65 1.65 0 0 0 1.82.33H9a1.65 1.65 0 0 0 1-1.51V3a2 2 0 1 1 4 0v.09a1.65 1.65 0 0 0 1 1.51 1.65 1.65 0 0 0 1.82-.33l.06-.06a2 2 0 1 1 2.83 2.83l-.06.06a1.65 1.65 0 0 0-.33 1.82V9a1.65 1.65 0 0 0 1.51 1H21a2 2 0 1 1 0 4h-.09a1.65 1.65 0 0 0-1.51 1", label: "Settings", href: "#" },
  ],
  primaryLabel: "New project",
  secondaryLabel: "Invite people",
  side: "right",
  draggable: true,
  size: 360,
  surfaceColor: "#FFFFFF",
  textColor: "#18181B",
  mutedColor: "#52525B",
  accentColor: "#4F46E5",
  onAccentColor: "#FFFFFF",
  borderColor: "#E4E4E7",
  backdropOpacity: 40,
  backdropBlur: 2,
  borderRadius: 20,
  // @pui-defaults-end
};

type DrawerProps = Partial<DrawerConfig> &
  Omit<ComponentPropsWithoutRef<"div">, "children"> & {
    /** Open on load, as a real modal (focus moves in). */
    startOpen?: boolean;
    /** Replaces the sample links with your own content. */
    children?: ReactNode;
    onPrimary?: () => void;
    onSecondary?: () => void;
  };

const CLOSE = "M18 6 6 18M6 6l12 12";

/**
 * Keeps Tab inside the modal: from the last control back to the first, and
 * Shift+Tab the other way. (Browsers may otherwise let it reach the
 * address bar.)
 */
function wrapTab(event: KeyboardEvent<HTMLDialogElement>) {
  if (event.key !== "Tab") return;
  const controls = Array.from(
    event.currentTarget.querySelectorAll<HTMLElement>("a[href], button:not(:disabled), input:not(:disabled), select, textarea, [tabindex='0']"),
  );
  const first = controls[0];
  const last = controls[controls.length - 1];
  if (event.shiftKey && document.activeElement === first) {
    event.preventDefault();
    last?.focus();
  } else if (!event.shiftKey && document.activeElement === last) {
    event.preventDefault();
    first?.focus();
  }
}

/** Stops the page scrolling behind the modal; returns the undo. */
function lockScroll() {
  const root = document.documentElement;
  const before = root.style.overflow;
  root.style.overflow = "hidden";
  return () => {
    root.style.overflow = before;
  };
}

/** Where each side sits, and where it slides in from. */
const SIDES = {
  right: {
    place: "ml-auto mr-0 h-dvh max-h-dvh translate-x-full open:translate-x-0 starting:open:translate-x-full",
    corners: (r: number) => `${r}px 0 0 ${r}px`,
  },
  left: {
    place: "mr-auto ml-0 h-dvh max-h-dvh -translate-x-full open:translate-x-0 starting:open:-translate-x-full",
    corners: (r: number) => `0 ${r}px ${r}px 0`,
  },
  bottom: {
    place: "mb-0 mt-auto w-full max-w-none translate-y-full open:translate-y-0 starting:open:translate-y-full",
    corners: (r: number) => `${r}px ${r}px 0 0`,
  },
  top: {
    place: "mt-0 mb-auto w-full max-w-none -translate-y-full open:translate-y-0 starting:open:-translate-y-full",
    corners: (r: number) => `0 0 ${r}px ${r}px`,
  },
};

/**
 * A drawer (a modal sheet from any edge) on the native <dialog> element:
 * focus moves in and stays in, Escape closes it, focus returns to the
 * button, and the page behind doesn't scroll. From the bottom it becomes a
 * phone-style sheet you can drag down to dismiss.
 */
export function Drawer({
  triggerLabel = drawerDefaults.triggerLabel,
  title = drawerDefaults.title,
  description = drawerDefaults.description,
  links = drawerDefaults.links,
  primaryLabel = drawerDefaults.primaryLabel,
  secondaryLabel = drawerDefaults.secondaryLabel,
  side = drawerDefaults.side,
  draggable = drawerDefaults.draggable,
  size = drawerDefaults.size,
  startOpen = false,
  surfaceColor = drawerDefaults.surfaceColor,
  textColor = drawerDefaults.textColor,
  mutedColor = drawerDefaults.mutedColor,
  accentColor = drawerDefaults.accentColor,
  onAccentColor = drawerDefaults.onAccentColor,
  borderColor = drawerDefaults.borderColor,
  backdropOpacity = drawerDefaults.backdropOpacity,
  backdropBlur = drawerDefaults.backdropBlur,
  borderRadius = drawerDefaults.borderRadius,
  onPrimary,
  onSecondary,
  className = "",
  style,
  children,
  ...props
}: DrawerProps) {
  const id = useId();
  const dialogRef = useRef<HTMLDialogElement>(null);
  const triggerRef = useRef<HTMLButtonElement>(null);
  const closeRef = useRef<HTMLButtonElement>(null);
  const drag = useRef<{ start: number; distance: number } | null>(null);
  const unlockScroll = useRef<(() => void) | null>(null);

  // Shown open on load (handy while styling). Unmounting unlocks the page.
  useEffect(() => {
    if (startOpen) {
      dialogRef.current?.showModal();
      unlockScroll.current ??= lockScroll();
    }
    return () => {
      unlockScroll.current?.();
      unlockScroll.current = null;
    };
  }, [startOpen]);

  const show = () => {
    dialogRef.current?.showModal();
    closeRef.current?.focus();
    unlockScroll.current ??= lockScroll();
  };
  const close = () => dialogRef.current?.close();

  const sheet = side === "bottom" && draggable;
  const setOffset = (px: number) => {
    const el = dialogRef.current;
    if (!el) return;
    el.style.translate = px > 0 ? `0 ${px}px` : "";
    el.style.transition = px > 0 ? "none" : "";
  };
  const onDragStart = (event: PointerEvent<HTMLDivElement>) => {
    event.currentTarget.setPointerCapture(event.pointerId);
    drag.current = { start: event.clientY, distance: 0 };
  };
  const onDragMove = (event: PointerEvent<HTMLDivElement>) => {
    if (!drag.current) return;
    drag.current.distance = Math.max(0, event.clientY - drag.current.start);
    setOffset(drag.current.distance);
  };
  const onDragEnd = () => {
    const distance = drag.current?.distance ?? 0;
    drag.current = null;
    setOffset(0);
    // Past a third of the sheet (between 60 and 120px), let it go.
    if (distance > Math.min(120, Math.max(60, (dialogRef.current?.offsetHeight ?? 0) / 3))) close();
  };

  const vertical = side === "left" || side === "right";
  const pill = "inline-flex flex-1 cursor-pointer items-center justify-center rounded-lg px-4 py-2.5 text-sm font-semibold transition focus-visible:outline-2 focus-visible:outline-offset-2";
  const hover = `color-mix(in srgb, ${mutedColor} 10%, transparent)`;

  return (
    <div {...props} className={className} style={style}>
      <button
        ref={triggerRef}
        type="button"
        aria-haspopup="dialog"
        onClick={show}
        className={`${pill} flex-none hover:opacity-90`}
        style={{ backgroundColor: accentColor, color: onAccentColor, outlineColor: accentColor }}
      >
        {triggerLabel}
      </button>

      <dialog
        ref={dialogRef}
        aria-labelledby={`${id}-title`}
        aria-describedby={description ? `${id}-description` : undefined}
        onKeyDown={wrapTab}
        onClose={() => {
          unlockScroll.current?.();
          unlockScroll.current = null;
          triggerRef.current?.focus();
        }}
        onClick={(event) => {
          if (event.target === event.currentTarget) close();
        }}
        className={`fixed inset-0 border-0 p-0 shadow-2xl backdrop:bg-[var(--drawer-backdrop)] backdrop:backdrop-blur-[var(--drawer-blur)] transition-[translate,display,overlay] transition-discrete duration-300 ease-[cubic-bezier(0.32,0.72,0,1)] motion-reduce:transition-none ${SIDES[side].place}`}
        style={
          {
            width: vertical ? `min(${size}px, calc(100vw - 2.5rem))` : undefined,
            height: vertical ? undefined : `min(${size}px, calc(100dvh - 2.5rem))`,
            backgroundColor: surfaceColor,
            color: textColor,
            borderRadius: SIDES[side].corners(borderRadius),
            "--drawer-backdrop": `rgb(0 0 0 / ${backdropOpacity / 100})`,
            "--drawer-blur": `${backdropBlur}px`,
          } as CSSProperties
        }
      >
        <div className="flex h-full flex-col">
          {sheet && (
            <div
              aria-hidden="true"
              onPointerDown={onDragStart}
              onPointerMove={onDragMove}
              onPointerUp={onDragEnd}
              onPointerCancel={onDragEnd}
              className="flex cursor-grab touch-none justify-center pt-3 pb-1 active:cursor-grabbing"
            >
              <span className="h-1.5 w-10 rounded-full" style={{ backgroundColor: borderColor }} />
            </div>
          )}

          <header className={`flex items-start gap-3 px-6 ${sheet ? "pt-2" : "pt-6"}`}>
            <div className="min-w-0 flex-1">
              <h2 id={`${id}-title`} className="text-lg font-semibold tracking-tight">
                {title}
              </h2>
              {description && (
                <p id={`${id}-description`} className="mt-1 text-sm" style={{ color: mutedColor }}>
                  {description}
                </p>
              )}
            </div>
            <button
              ref={closeRef}
              type="button"
              aria-label="Close"
              onClick={close}
              className="-mt-1 -mr-2 grid size-9 shrink-0 cursor-pointer place-items-center rounded-lg transition-colors hover:bg-[var(--drawer-hover)] focus-visible:outline-2"
              style={{ color: mutedColor, outlineColor: accentColor, "--drawer-hover": hover } as CSSProperties}
            >
              <Icon d={CLOSE} className="size-5" />
            </button>
          </header>

          <div className="min-h-0 flex-1 overflow-y-auto px-3 py-4">
            {children ?? (
              <nav aria-label={title}>
                <ul className="space-y-0.5">
                  {links.map((link, index) => (
                    <li key={index}>
                      <a
                        href={safeHref(link.href)}
                        onClick={close}
                        className="flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium transition-colors hover:bg-[var(--drawer-hover)] focus-visible:outline-2 focus-visible:-outline-offset-2"
                        style={{ outlineColor: accentColor, "--drawer-hover": hover } as CSSProperties}
                      >
                        <span style={{ color: mutedColor }}>
                          <Icon d={link.icon} className="size-5" />
                        </span>
                        {link.label}
                      </a>
                    </li>
                  ))}
                </ul>
              </nav>
            )}
          </div>

          {(primaryLabel || secondaryLabel) && (
            <footer className="flex gap-2 border-t px-6 py-4" style={{ borderColor }}>
              {secondaryLabel && (
                <button
                  type="button"
                  onClick={() => {
                    onSecondary?.();
                    close();
                  }}
                  className={`${pill} border hover:bg-[var(--drawer-hover)]`}
                  style={{ borderColor, outlineColor: accentColor, "--drawer-hover": hover } as CSSProperties}
                >
                  {secondaryLabel}
                </button>
              )}
              {primaryLabel && (
                <button
                  type="button"
                  onClick={() => {
                    onPrimary?.();
                    close();
                  }}
                  className={`${pill} hover:opacity-90`}
                  style={{ backgroundColor: accentColor, color: onAccentColor, outlineColor: accentColor }}
                >
                  {primaryLabel}
                </button>
              )}
            </footer>
          )}
        </div>
      </dialog>
    </div>
  );
}
