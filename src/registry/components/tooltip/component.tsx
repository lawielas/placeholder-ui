"use client";

import { useEffect, useId, useRef, useState, type CSSProperties, type HTMLAttributes } from "react";

export type TooltipConfig = {
  triggerLabel: string;
  content: string;
  placement: "top" | "bottom" | "left" | "right";
  delay: number;
  animation: "spring" | "fade";
  showArrow: boolean;
  maxWidth: number;
  backgroundColor: string;
  textColor: string;
  borderRadius: number;
  fontSize: number;
};

export const tooltipDefaults: TooltipConfig = {
  // @pui-defaults-start
  triggerLabel: "Hover or focus me",
  content: "Tooltips show on hover and keyboard focus. Press Escape to hide.",
  placement: "top",
  delay: 150,
  animation: "spring",
  showArrow: true,
  maxWidth: 240,
  backgroundColor: "#1C1917",
  textColor: "#FAFAF9",
  borderRadius: 10,
  fontSize: 14,
  // @pui-defaults-end
};

type TooltipProps = Partial<TooltipConfig> & Omit<HTMLAttributes<HTMLSpanElement>, "children">;

// Where the tooltip sits, and the edge it grows from. Phones have no room
// beside the trigger, so left and right sit on top there.
const PLACEMENT = {
  top: { box: "bottom-full left-1/2 -translate-x-1/2 pb-2", origin: "bottom", shift: "translate-y-1" },
  bottom: { box: "top-full left-1/2 -translate-x-1/2 pt-2", origin: "top", shift: "-translate-y-1" },
  left: { box: "max-sm:bottom-full max-sm:left-1/2 max-sm:-translate-x-1/2 max-sm:pb-2 sm:top-1/2 sm:right-full sm:-translate-y-1/2 sm:pr-2", origin: "right", shift: "translate-x-1" },
  right: { box: "max-sm:bottom-full max-sm:left-1/2 max-sm:-translate-x-1/2 max-sm:pb-2 sm:top-1/2 sm:left-full sm:-translate-y-1/2 sm:pl-2", origin: "left", shift: "-translate-x-1" },
};

const ARROW = {
  top: "top-full left-1/2 -translate-x-1/2 -translate-y-1/2",
  bottom: "bottom-full left-1/2 -translate-x-1/2 translate-y-1/2",
  left: "max-sm:top-full max-sm:left-1/2 sm:top-1/2 sm:left-full -translate-x-1/2 -translate-y-1/2",
  right: "max-sm:top-full max-sm:left-1/2 max-sm:-translate-x-1/2 sm:top-1/2 sm:right-full sm:translate-x-1/2 -translate-y-1/2",
};

/**
 * A tooltip that springs into place. It follows WCAG 1.4.13: it shows on
 * hover and on keyboard focus, you can move the pointer onto it (the gap is
 * part of the hover area), Escape hides it without moving focus, and it
 * stays until you leave. The trigger points to it with aria-describedby.
 */
export function Tooltip({
  triggerLabel = tooltipDefaults.triggerLabel,
  content = tooltipDefaults.content,
  placement = tooltipDefaults.placement,
  delay = tooltipDefaults.delay,
  animation = tooltipDefaults.animation,
  showArrow = tooltipDefaults.showArrow,
  maxWidth = tooltipDefaults.maxWidth,
  backgroundColor = tooltipDefaults.backgroundColor,
  textColor = tooltipDefaults.textColor,
  borderRadius = tooltipDefaults.borderRadius,
  fontSize = tooltipDefaults.fontSize,
  className = "",
  style,
  ...props
}: TooltipProps) {
  const tooltipId = useId();
  const [open, setOpen] = useState(false);
  const hovering = useRef(false);
  const focused = useRef(false);
  const timer = useRef<ReturnType<typeof setTimeout>>(undefined);

  useEffect(() => () => clearTimeout(timer.current), []);

  // Escape hides it from anywhere, without moving focus (WCAG 1.4.13).
  useEffect(() => {
    if (!open) return;
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") setOpen(false);
    };
    document.addEventListener("keydown", onKeyDown);
    return () => document.removeEventListener("keydown", onKeyDown);
  }, [open]);

  function show(immediately: boolean) {
    clearTimeout(timer.current);
    if (immediately) setOpen(true);
    else timer.current = setTimeout(() => setOpen(true), delay);
  }

  function hideIfIdle() {
    clearTimeout(timer.current);
    // A short grace period lets the pointer cross onto the tooltip.
    timer.current = setTimeout(() => {
      if (!hovering.current && !focused.current) setOpen(false);
    }, 100);
  }

  const where = PLACEMENT[placement];
  const motion =
    animation === "spring"
      ? "transition-[opacity,scale,translate,visibility] duration-300 ease-[cubic-bezier(0.34,1.56,0.64,1)]"
      : "transition-[opacity,visibility] duration-200 ease-out";

  return (
    <span
      {...props}
      className={`relative inline-flex ${className}`}
      style={style}
      onPointerEnter={(event) => {
        if (event.pointerType !== "mouse") return;
        hovering.current = true;
        show(false);
      }}
      onPointerLeave={(event) => {
        if (event.pointerType !== "mouse") return;
        hovering.current = false;
        hideIfIdle();
      }}
      onFocus={() => {
        focused.current = true;
        show(true);
      }}
      onBlur={() => {
        focused.current = false;
        hideIfIdle();
      }}
    >
      <button
          type="button"
          aria-describedby={tooltipId}
          className="cursor-pointer rounded-lg border border-black/15 bg-white px-4 py-2 text-sm font-medium text-stone-900 shadow-sm transition-colors hover:bg-stone-50 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-stone-900"
        >
          {triggerLabel}
        </button>

      {/* The padding on this wrapper bridges the gap, so hover isn't lost. */}
      <span
        className={`absolute z-50 ${where.box} ${open ? "visible" : "invisible pointer-events-none"}`}
        style={{ width: "max-content", maxWidth }}
      >
        <span
          id={tooltipId}
          role="tooltip"
          data-state={open ? "open" : "closed"}
          className={`relative block px-3 py-2 leading-snug shadow-lg motion-reduce:transition-none ${motion} ${
            open ? "visible scale-100 opacity-100" : `invisible opacity-0 ${animation === "spring" ? `scale-90 ${where.shift}` : ""}`
          }`}
          style={{ backgroundColor, color: textColor, borderRadius, fontSize, transformOrigin: where.origin } as CSSProperties}
        >
          {content}
          {showArrow && (
            <span aria-hidden="true" className={`absolute size-2.5 rotate-45 ${ARROW[placement]}`} style={{ backgroundColor, borderRadius: 2 }} />
          )}
        </span>
      </span>
    </span>
  );
}
