"use client";

import {
  useEffect,
  useId,
  useRef,
  useState,
  type ComponentPropsWithoutRef,
  type CSSProperties,
  type FormEvent,
  type ReactNode,
} from "react";

import { Icon } from "../../shared/parts/icon";

export type PopoverConfig = {
  triggerLabel: string;
  title: string;
  body: string;
  showForm: boolean;
  inputLabel: string;
  placeholder: string;
  submitLabel: string;
  doneMessage: string;
  side: "bottom" | "top";
  align: "start" | "center" | "end";
  showArrow: boolean;
  surfaceColor: string;
  textColor: string;
  mutedColor: string;
  accentColor: string;
  onAccentColor: string;
  borderColor: string;
  width: number;
  borderRadius: number;
};

export const popoverDefaults: PopoverConfig = {
  // @pui-defaults-start
  triggerLabel: "Invite",
  title: "Invite to this board",
  body: "They'll get an email with a link to join. Anyone you invite can edit.",
  showForm: true,
  inputLabel: "Email address",
  placeholder: "name@example.com",
  submitLabel: "Send invite",
  doneMessage: "Invite sent.",
  side: "bottom",
  align: "center",
  showArrow: true,
  surfaceColor: "#FFFFFF",
  textColor: "#0F172A",
  mutedColor: "#475569",
  accentColor: "#0F766E",
  onAccentColor: "#FFFFFF",
  borderColor: "#E2E8F0",
  width: 320,
  borderRadius: 14,
  // @pui-defaults-end
};

type PopoverProps = Partial<PopoverConfig> &
  Omit<ComponentPropsWithoutRef<"div">, "children" | "onSubmit"> & {
    /** Open on load without taking focus; it stays open until used or Escape. */
    startOpen?: boolean;
    /** Replaces the sample body and form with your own content. */
    children?: ReactNode;
    /** Called with the input's value when the form is sent. */
    onSubmit?: (value: string) => void;
  };

const CLOSE = "M18 6 6 18M6 6l12 12";
const ALIGN = { start: "left-0", center: "left-1/2 -translate-x-1/2", end: "right-0" };
const ARROW = { start: "left-6", center: "left-1/2 -translate-x-1/2", end: "right-6" };

/**
 * A popover: a small non-modal dialog tied to a button. It opens with focus
 * on its first field, closes with Escape (focus goes back to the button), a
 * click outside, or tabbing out, and leaves the rest of the page usable.
 */
export function Popover({
  triggerLabel = popoverDefaults.triggerLabel,
  title = popoverDefaults.title,
  body = popoverDefaults.body,
  showForm = popoverDefaults.showForm,
  inputLabel = popoverDefaults.inputLabel,
  placeholder = popoverDefaults.placeholder,
  submitLabel = popoverDefaults.submitLabel,
  doneMessage = popoverDefaults.doneMessage,
  side = popoverDefaults.side,
  align = popoverDefaults.align,
  showArrow = popoverDefaults.showArrow,
  startOpen = false,
  surfaceColor = popoverDefaults.surfaceColor,
  textColor = popoverDefaults.textColor,
  mutedColor = popoverDefaults.mutedColor,
  accentColor = popoverDefaults.accentColor,
  onAccentColor = popoverDefaults.onAccentColor,
  borderColor = popoverDefaults.borderColor,
  width = popoverDefaults.width,
  borderRadius = popoverDefaults.borderRadius,
  onSubmit,
  className = "",
  style,
  children,
  ...props
}: PopoverProps) {
  const id = useId();
  const rootRef = useRef<HTMLDivElement>(null);
  const triggerRef = useRef<HTMLButtonElement>(null);
  const panelRef = useRef<HTMLDivElement>(null);
  const [open, setOpen] = useState(startOpen);
  const [sent, setSent] = useState(false);
  // Focus moves in when opened by the button, not when shown open on load.
  const takeFocus = useRef(false);

  const focusIn = () => {
    const panel = panelRef.current;
    const first = panel?.querySelector<HTMLElement>("input, textarea, select, button:not([data-close]), a[href]");
    (first ?? panel)?.focus();
  };

  useEffect(() => {
    if (open && takeFocus.current) focusIn();
  }, [open]);

  // A press outside closes it (shown open on load, it stays put).
  useEffect(() => {
    if (!open || !takeFocus.current) return;
    const onPointerDown = (event: PointerEvent) => {
      if (!rootRef.current?.contains(event.target as Node)) setOpen(false);
    };
    document.addEventListener("pointerdown", onPointerDown);
    return () => document.removeEventListener("pointerdown", onPointerDown);
  }, [open]);

  const close = (refocus: boolean) => {
    setOpen(false);
    if (refocus) triggerRef.current?.focus();
  };

  const submit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const value = new FormData(event.currentTarget).get("value");
    onSubmit?.(typeof value === "string" ? value : "");
    setSent(true);
    event.currentTarget.reset();
  };

  const field = "w-full rounded-lg border px-3 py-2 text-sm outline-none focus:border-[var(--pop-accent)] focus:ring-2 focus:ring-[var(--pop-ring)]";

  return (
    <div
      {...props}
      ref={rootRef}
      className={`relative inline-block ${className}`}
      style={{ ...style, "--pop-accent": accentColor, "--pop-ring": `color-mix(in srgb, ${accentColor} 25%, transparent)` } as CSSProperties}
    >
      <button
        ref={triggerRef}
        type="button"
        aria-haspopup="dialog"
        aria-expanded={open}
        aria-controls={open ? `${id}-panel` : undefined}
        onClick={() => {
          setSent(false);
          if (open && !takeFocus.current) {
            // Shown open on load: a click steps into it instead of closing it.
            takeFocus.current = true;
            focusIn();
            return;
          }
          takeFocus.current = true;
          setOpen((value) => !value);
        }}
        className="inline-flex cursor-pointer items-center gap-2 rounded-lg border px-4 py-2 text-sm font-semibold shadow-sm transition hover:opacity-90 focus-visible:outline-2 focus-visible:outline-offset-2"
        style={{ backgroundColor: surfaceColor, color: textColor, borderColor, outlineColor: accentColor }}
      >
        {triggerLabel}
      </button>

      {open && (
        <div
          ref={panelRef}
          id={`${id}-panel`}
          role="dialog"
          aria-labelledby={`${id}-title`}
          tabIndex={-1}
          onKeyDown={(event) => {
            if (event.key === "Escape") {
              event.stopPropagation();
              close(true);
            }
          }}
          onBlur={(event) => {
            // Tabbing out of the popover (not to its button) closes it.
            const next = event.relatedTarget as Node | null;
            if (next && !rootRef.current?.contains(next)) close(false);
          }}
          className={`absolute z-50 ${ALIGN[align]} ${side === "bottom" ? "top-full mt-3" : "bottom-full mb-3"} border p-4 text-left shadow-xl outline-none transition-[opacity,translate] duration-150 starting:opacity-0 ${side === "bottom" ? "starting:-translate-y-1" : "starting:translate-y-1"} motion-reduce:transition-none`}
          style={{ width: `min(${width}px, calc(100vw - 2rem))`, backgroundColor: surfaceColor, color: textColor, borderColor, borderRadius }}
        >
          {showArrow && (
            <span
              aria-hidden="true"
              className={`absolute ${ARROW[align]} ${side === "bottom" ? "-top-[7px] border-t border-l" : "-bottom-[7px] border-r border-b"} size-3 rotate-45`}
              style={{ backgroundColor: surfaceColor, borderColor }}
            />
          )}
          <div className="flex items-start gap-2">
            <h2 id={`${id}-title`} className="flex-1 text-sm font-semibold">
              {title}
            </h2>
            <button
              type="button"
              data-close
              aria-label="Close"
              onClick={() => close(true)}
              className="-mt-1 -mr-1 grid size-7 shrink-0 cursor-pointer place-items-center rounded-md transition-colors hover:bg-[var(--pop-hover)] focus-visible:outline-2"
              style={{ color: mutedColor, outlineColor: accentColor, "--pop-hover": `color-mix(in srgb, ${mutedColor} 12%, transparent)` } as CSSProperties}
            >
              <Icon d={CLOSE} className="size-4" />
            </button>
          </div>
          {children ?? (
            <>
              {body && (
                <p className="mt-1 text-sm leading-relaxed" style={{ color: mutedColor }}>
                  {body}
                </p>
              )}
              {showForm && (
                <form onSubmit={submit} className="mt-3 space-y-2">
                  <label htmlFor={`${id}-input`} className="block text-xs font-medium">
                    {inputLabel}
                  </label>
                  <div className="flex gap-2">
                    <input
                      id={`${id}-input`}
                      name="value"
                      type="email"
                      required
                      placeholder={placeholder}
                      onChange={() => setSent(false)}
                      className={field}
                      style={{ borderColor, backgroundColor: surfaceColor, color: textColor }}
                    />
                    <button
                      type="submit"
                      className="shrink-0 cursor-pointer rounded-lg px-3 py-2 text-sm font-semibold transition hover:opacity-90 focus-visible:outline-2 focus-visible:outline-offset-2"
                      style={{ backgroundColor: accentColor, color: onAccentColor, outlineColor: accentColor }}
                    >
                      {submitLabel}
                    </button>
                  </div>
                  <p role="status" className="min-h-4 text-xs font-medium" style={{ color: textColor }}>
                    {sent ? doneMessage : ""}
                  </p>
                </form>
              )}
            </>
          )}
        </div>
      )}
    </div>
  );
}
