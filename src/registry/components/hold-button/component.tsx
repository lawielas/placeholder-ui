"use client";

import {
  useEffect,
  useId,
  useRef,
  useState,
  type ComponentPropsWithoutRef,
  type KeyboardEvent,
  type MouseEvent,
  type PointerEvent,
} from "react";

export type HoldButtonConfig = {
  label: string;
  armedLabel: string;
  doneLabel: string;
  duration: number;
  resetAfter: number;
  tapToConfirm: boolean;
  showIcon: boolean;
  backgroundColor: string;
  fillColor: string;
  textColor: string;
  borderRadius: number;
  paddingX: number;
  paddingY: number;
  fontSize: number;
};

export const holdButtonDefaults: HoldButtonConfig = {
  // @pui-defaults-start
  label: "Hold to delete",
  armedLabel: "Press again to delete",
  doneLabel: "Deleted",
  duration: 1500,
  resetAfter: 2000,
  tapToConfirm: true,
  showIcon: true,
  backgroundColor: "#DC2626",
  fillColor: "#7F1D1D",
  textColor: "#FFFFFF",
  borderRadius: 10,
  paddingX: 22,
  paddingY: 12,
  fontSize: 15,
  // @pui-defaults-end
};

type HoldButtonProps = Partial<HoldButtonConfig> &
  ComponentPropsWithoutRef<"button"> & {
    /** Runs once the hold (or the second press) completes. */
    onConfirm?: () => void;
  };

type Status = "idle" | "holding" | "armed" | "done";

/** A press shorter than this counts as a tap, not a hold. */
const TAP_MS = 250;
/** How long "Press again" waits for the second press. */
const ARMED_MS = 3000;

/**
 * Press and hold to confirm a destructive action. A fill sweeps across
 * the button and rewinds if you let go early. Works with the pointer,
 * touch and the keyboard (hold Space or Enter). People who can't hold,
 * and screen reader users, can tap twice instead ("Press again to delete").
 * The result is announced through a polite live region.
 */
export function HoldButton({
  label = holdButtonDefaults.label,
  armedLabel = holdButtonDefaults.armedLabel,
  doneLabel = holdButtonDefaults.doneLabel,
  duration = holdButtonDefaults.duration,
  resetAfter = holdButtonDefaults.resetAfter,
  tapToConfirm = holdButtonDefaults.tapToConfirm,
  showIcon = holdButtonDefaults.showIcon,
  backgroundColor = holdButtonDefaults.backgroundColor,
  fillColor = holdButtonDefaults.fillColor,
  textColor = holdButtonDefaults.textColor,
  borderRadius = holdButtonDefaults.borderRadius,
  paddingX = holdButtonDefaults.paddingX,
  paddingY = holdButtonDefaults.paddingY,
  fontSize = holdButtonDefaults.fontSize,
  onConfirm,
  className = "",
  style,
  type = "button",
  onClick,
  onKeyDown,
  onKeyUp,
  onPointerDown,
  onPointerUp,
  onPointerLeave,
  onPointerCancel,
  ...props
}: HoldButtonProps) {
  const hintId = useId();
  const [status, setStatus] = useState<Status>("idle");
  const fillRef = useRef<HTMLSpanElement>(null);
  const animationRef = useRef<Animation | null>(null);
  const holdTimer = useRef<ReturnType<typeof setTimeout>>(undefined);
  const stateTimer = useRef<ReturnType<typeof setTimeout>>(undefined);
  const press = useRef<{ at: number; wasArmed: boolean } | null>(null);
  // Set when a pointer or key press handles the interaction, so the
  // click that follows it is ignored.
  const handled = useRef(false);

  useEffect(
    () => () => {
      clearTimeout(holdTimer.current);
      clearTimeout(stateTimer.current);
      animationRef.current?.cancel();
    },
    [],
  );

  function animateFill(from: number, to: number, ms: number) {
    const fill = fillRef.current;
    animationRef.current?.cancel();
    animationRef.current = null;
    if (!fill || typeof fill.animate !== "function") return;
    animationRef.current = fill.animate(
      [{ transform: `scaleX(${from})` }, { transform: `scaleX(${to})` }],
      { duration: ms, easing: to > from ? "linear" : "ease-out", fill: "forwards" },
    );
  }

  function fillProgress() {
    const timing = animationRef.current?.effect?.getComputedTiming();
    return typeof timing?.progress === "number" ? timing.progress : 0;
  }

  function after(ms: number, next: Status) {
    clearTimeout(stateTimer.current);
    stateTimer.current = setTimeout(() => {
      if (next === "idle") animateFill(fillProgress(), 0, 200);
      setStatus(next);
    }, ms);
  }

  function complete() {
    clearTimeout(holdTimer.current);
    press.current = null;
    animateFill(fillProgress(), 1, 120);
    setStatus("done");
    onConfirm?.();
    after(resetAfter, "idle");
  }

  function arm() {
    setStatus("armed");
    after(ARMED_MS, "idle");
  }

  function start() {
    if (status === "done" || press.current) return;
    clearTimeout(stateTimer.current);
    press.current = { at: Date.now(), wasArmed: status === "armed" };
    setStatus("holding");
    animateFill(0, 1, duration);
    holdTimer.current = setTimeout(complete, duration);
  }

  function release(cancelled: boolean) {
    // The click that follows this release (if any) fires first, then reset.
    setTimeout(() => {
      handled.current = false;
    }, 0);
    const current = press.current;
    if (!current) return;
    press.current = null;
    clearTimeout(holdTimer.current);
    const progress = fillProgress();
    animateFill(progress, 0, Math.max(120, progress * 400));

    const tapped = !cancelled && Date.now() - current.at < TAP_MS;
    if (tapped && tapToConfirm) {
      if (current.wasArmed) complete();
      else arm();
    } else {
      setStatus("idle");
    }
  }

  function handlePointerDown(event: PointerEvent<HTMLButtonElement>) {
    onPointerDown?.(event);
    if (event.button !== 0) return;
    handled.current = true;
    start();
  }

  function handleKeyDown(event: KeyboardEvent<HTMLButtonElement>) {
    onKeyDown?.(event);
    if (event.key !== " " && event.key !== "Enter") return;
    // Stop the browser's own click; the hold decides what happens.
    event.preventDefault();
    handled.current = true;
    if (!event.repeat) start();
  }

  function handleKeyUp(event: KeyboardEvent<HTMLButtonElement>) {
    onKeyUp?.(event);
    if (event.key !== " " && event.key !== "Enter") return;
    event.preventDefault();
    release(false);
  }

  function handleClick(event: MouseEvent<HTMLButtonElement>) {
    onClick?.(event);
    if (handled.current) {
      handled.current = false;
      return;
    }
    // A click with no press before it comes from assistive technology:
    // there's no way to hold, so it counts as a tap.
    if (status === "done" || !tapToConfirm) return;
    if (status === "armed") complete();
    else arm();
  }

  const text = status === "done" ? doneLabel : status === "armed" ? armedLabel : label;
  const announcement = status === "done" ? doneLabel : status === "armed" ? armedLabel : "";

  return (
    <>
      <button
        {...props}
        type={type}
        aria-describedby={hintId}
        aria-disabled={status === "done" || undefined}
        onPointerDown={handlePointerDown}
        onPointerUp={(event) => {
          onPointerUp?.(event);
          release(false);
        }}
        onPointerLeave={(event) => {
          onPointerLeave?.(event);
          release(true);
        }}
        onPointerCancel={(event) => {
          onPointerCancel?.(event);
          release(true);
        }}
        onKeyDown={handleKeyDown}
        onKeyUp={handleKeyUp}
        onBlur={() => release(true)}
        onClick={handleClick}
        onContextMenu={(event) => event.preventDefault()}
        className={`relative inline-flex cursor-pointer touch-manipulation items-center justify-center gap-2 overflow-hidden font-semibold select-none [-webkit-touch-callout:none] focus-visible:outline-2 focus-visible:outline-offset-4 aria-disabled:cursor-default ${className}`}
        style={{
          backgroundColor,
          color: textColor,
          borderRadius,
          padding: `${paddingY}px ${paddingX}px`,
          fontSize,
          outlineColor: backgroundColor,
          ...style,
        }}
      >
        <span
          ref={fillRef}
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 origin-left"
          style={{ backgroundColor: fillColor, transform: "scaleX(0)" }}
        />
        {showIcon && (
          <svg
            viewBox="0 0 24 24"
            width="1.1em"
            height="1.1em"
            aria-hidden="true"
            fill="none"
            stroke="currentColor"
            strokeWidth="2"
            strokeLinecap="round"
            strokeLinejoin="round"
            className="relative shrink-0"
          >
            {status === "done" ? (
              <path d="m5 12.5 4.5 4.5L19 7.5" />
            ) : (
              <path d="M4 7h16M10 11v6M14 11v6M5 7l1 12a2 2 0 0 0 2 2h8a2 2 0 0 0 2-2l1-12M9 7V4h6v3" />
            )}
          </svg>
        )}
        <span className="relative whitespace-nowrap">{text}</span>
      </button>
      <span id={hintId} className="sr-only">
        {tapToConfirm ? "Press and hold, or press twice, to confirm." : "Press and hold to confirm."}
      </span>
      <span aria-live="polite" className="sr-only">
        {announcement}
      </span>
    </>
  );
}
