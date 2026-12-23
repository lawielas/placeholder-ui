"use client";

import {
  useEffect,
  useId,
  useRef,
  type ComponentPropsWithoutRef,
  type CSSProperties,
  type KeyboardEvent,
  type ReactNode,
} from "react";

import { Icon } from "../../shared/parts/icon";

export type DialogConfig = {
  triggerLabel: string;
  title: string;
  description: string;
  confirmLabel: string;
  cancelLabel: string;
  tone: "default" | "danger";
  showIcon: boolean;
  showClose: boolean;
  closeOnBackdrop: boolean;
  size: "sm" | "md" | "lg";
  motion: "zoom" | "rise" | "none";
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

export const dialogDefaults: DialogConfig = {
  // @pui-defaults-start
  triggerLabel: "Delete project",
  title: "Delete this project?",
  description: "The project, its files and its history will be removed for everyone. You can't undo this.",
  confirmLabel: "Delete project",
  cancelLabel: "Cancel",
  tone: "danger",
  showIcon: true,
  showClose: true,
  closeOnBackdrop: true,
  size: "sm",
  motion: "zoom",
  surfaceColor: "#FFFFFF",
  textColor: "#1C1917",
  mutedColor: "#57534E",
  accentColor: "#B91C1C",
  onAccentColor: "#FFFFFF",
  borderColor: "#E7E5E4",
  backdropOpacity: 45,
  backdropBlur: 4,
  borderRadius: 16,
  // @pui-defaults-end
};

type DialogProps = Partial<DialogConfig> &
  Omit<ComponentPropsWithoutRef<"div">, "children"> & {
    /** Open on load, as a real modal (focus moves in). */
    startOpen?: boolean;
    /** Extra content between the description and the buttons (a form, say). */
    children?: ReactNode;
    /** Called when the confirm button is pressed (the dialog then closes). */
    onConfirm?: () => void;
  };

const WIDTH = { sm: "28rem", md: "36rem", lg: "48rem" };
const MOTION = {
  zoom: "scale-95 opacity-0 open:scale-100 open:opacity-100 starting:open:scale-95 starting:open:opacity-0",
  rise: "translate-y-6 opacity-0 open:translate-y-0 open:opacity-100 starting:open:translate-y-6 starting:open:opacity-0",
  none: "",
};
const WARNING = "M21.73 18l-8-14a2 2 0 0 0-3.48 0l-8 14A2 2 0 0 0 4 21h16a2 2 0 0 0 1.73-3M12 9v4M12 17h.01";
const INFO = "M2 12a10 10 0 1 0 20 0a10 10 0 1 0 -20 0ZM12 16v-4M12 8h.01";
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

/**
 * A modal dialog on the native <dialog> element: everything behind it is
 * inert, focus moves in and stays in, Escape closes it, and focus returns to
 * the button that opened it. The page behind doesn't scroll while it's open.
 * The "danger" tone focuses Cancel first, so Enter can't destroy by accident.
 */
export function Dialog({
  triggerLabel = dialogDefaults.triggerLabel,
  title = dialogDefaults.title,
  description = dialogDefaults.description,
  confirmLabel = dialogDefaults.confirmLabel,
  cancelLabel = dialogDefaults.cancelLabel,
  tone = dialogDefaults.tone,
  showIcon = dialogDefaults.showIcon,
  showClose = dialogDefaults.showClose,
  closeOnBackdrop = dialogDefaults.closeOnBackdrop,
  size = dialogDefaults.size,
  motion = dialogDefaults.motion,
  startOpen = false,
  surfaceColor = dialogDefaults.surfaceColor,
  textColor = dialogDefaults.textColor,
  mutedColor = dialogDefaults.mutedColor,
  accentColor = dialogDefaults.accentColor,
  onAccentColor = dialogDefaults.onAccentColor,
  borderColor = dialogDefaults.borderColor,
  backdropOpacity = dialogDefaults.backdropOpacity,
  backdropBlur = dialogDefaults.backdropBlur,
  borderRadius = dialogDefaults.borderRadius,
  onConfirm,
  className = "",
  style,
  children,
  ...props
}: DialogProps) {
  const id = useId();
  const dialogRef = useRef<HTMLDialogElement>(null);
  const triggerRef = useRef<HTMLButtonElement>(null);
  const cancelRef = useRef<HTMLButtonElement>(null);
  const confirmRef = useRef<HTMLButtonElement>(null);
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
    // The safe choice gets focus first: Cancel for a destructive action.
    (tone === "danger" && cancelRef.current ? cancelRef.current : confirmRef.current)?.focus();
    unlockScroll.current ??= lockScroll();
  };
  const close = () => dialogRef.current?.close();

  const pill = "inline-flex cursor-pointer items-center justify-center rounded-lg px-4 py-2 text-sm font-semibold transition focus-visible:outline-2 focus-visible:outline-offset-2";
  const danger = tone === "danger";

  return (
    <div {...props} className={className} style={style}>
      <button
        ref={triggerRef}
        type="button"
        aria-haspopup="dialog"
        onClick={show}
        className={`${pill} hover:opacity-90`}
        style={{ backgroundColor: accentColor, color: onAccentColor, outlineColor: accentColor, borderRadius: Math.max(6, borderRadius - 6) }}
      >
        {triggerLabel}
      </button>

      <dialog
        ref={dialogRef}
        aria-labelledby={`${id}-title`}
        aria-describedby={`${id}-description`}
        onKeyDown={wrapTab}
        onClose={() => {
          unlockScroll.current?.();
          unlockScroll.current = null;
          triggerRef.current?.focus();
        }}
        onClick={(event) => {
          if (closeOnBackdrop && event.target === event.currentTarget) close();
        }}
        className={`fixed inset-0 z-50 m-auto max-h-[calc(100dvh-2rem)] w-[calc(100vw-2rem)] overflow-visible border-0 bg-transparent p-0 backdrop:bg-[var(--dialog-backdrop)] backdrop:backdrop-blur-[var(--dialog-blur)] transition-[opacity,scale,translate,display,overlay] transition-discrete duration-200 ease-out motion-reduce:transition-none ${MOTION[motion]}`}
        style={
          {
            maxWidth: WIDTH[size],
            color: textColor,
            "--dialog-backdrop": `rgb(0 0 0 / ${backdropOpacity / 100})`,
            "--dialog-blur": `${backdropBlur}px`,
          } as CSSProperties
        }
      >
        <div
          className="@container relative max-h-[calc(100dvh-2rem)] overflow-y-auto border p-6 shadow-2xl"
          style={{ backgroundColor: surfaceColor, borderColor, borderRadius }}
        >
          {showClose && (
            <button
              type="button"
              aria-label="Close"
              onClick={close}
              className="absolute top-3 right-3 grid size-9 cursor-pointer place-items-center rounded-lg transition-colors hover:bg-[var(--dialog-hover)] focus-visible:outline-2"
              style={{ color: mutedColor, outlineColor: accentColor, "--dialog-hover": `color-mix(in srgb, ${mutedColor} 12%, transparent)` } as CSSProperties}
            >
              <Icon d={CLOSE} className="size-5" />
            </button>
          )}

          <div className="flex gap-4">
            {showIcon && (
              <span
                aria-hidden="true"
                className="grid size-11 shrink-0 place-items-center rounded-full"
                style={{ backgroundColor: `color-mix(in srgb, ${accentColor} 12%, ${surfaceColor})`, color: accentColor }}
              >
                <Icon d={danger ? WARNING : INFO} className="size-5" />
              </span>
            )}
            <div className={`min-w-0 flex-1 ${showClose ? "pr-8" : ""}`}>
              <h2 id={`${id}-title`} className="text-lg font-semibold tracking-tight">
                {title}
              </h2>
              <p id={`${id}-description`} className="mt-2 text-sm leading-relaxed" style={{ color: mutedColor }}>
                {description}
              </p>
              {children && <div className="mt-4">{children}</div>}
            </div>
          </div>

          <div className="mt-6 flex flex-col-reverse gap-2 @sm:flex-row @sm:justify-end">
            {cancelLabel && (
              <button
                ref={cancelRef}
                type="button"
                onClick={close}
                className={`${pill} border hover:bg-[var(--dialog-hover)]`}
                style={{ borderColor, color: textColor, outlineColor: accentColor, "--dialog-hover": `color-mix(in srgb, ${mutedColor} 10%, transparent)` } as CSSProperties}
              >
                {cancelLabel}
              </button>
            )}
            <button
              ref={confirmRef}
              type="button"
              onClick={() => {
                onConfirm?.();
                close();
              }}
              className={`${pill} hover:opacity-90`}
              style={{ backgroundColor: accentColor, color: onAccentColor, outlineColor: accentColor }}
            >
              {confirmLabel}
            </button>
          </div>
        </div>
      </dialog>
    </div>
  );
}
