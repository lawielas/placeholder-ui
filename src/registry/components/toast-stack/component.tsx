"use client";

import { useEffect, useRef, useState, type ComponentPropsWithoutRef } from "react";

export type ToastStackConfig = {
  triggerLabel: string;
  title: string;
  message: string;
  variant: "success" | "info" | "warning" | "error";
  duration: number;
  position: "top-right" | "bottom-right" | "bottom-center";
  showProgress: boolean;
  accentColor: string;
  backgroundColor: string;
  textColor: string;
  borderRadius: number;
};

export const toastStackDefaults: ToastStackConfig = {
  // @pui-defaults-start
  triggerLabel: "Show toast",
  title: "Changes saved",
  message: "Your profile was updated.",
  variant: "success",
  duration: 4000,
  position: "bottom-right",
  showProgress: true,
  accentColor: "#15803D",
  backgroundColor: "#FFFFFF",
  textColor: "#1C1917",
  borderRadius: 12,
  // @pui-defaults-end
};

type ToastStackProps = Partial<ToastStackConfig> & ComponentPropsWithoutRef<"div">;

type Toast = { id: number; createdAt: number };

const ICONS = {
  success: "m9 12 2 2 4-4m7 2a10 10 0 1 1-20 0 10 10 0 0 1 20 0Z",
  info: "M12 16v-4m0-4h.01M22 12a10 10 0 1 1-20 0 10 10 0 0 1 20 0Z",
  warning: "M12 9v4m0 4h.01M10.3 3.9 1.8 18a2 2 0 0 0 1.7 3h17a2 2 0 0 0 1.7-3L13.7 3.9a2 2 0 0 0-3.4 0Z",
  error: "m15 9-6 6m0-6 6 6m7-3a10 10 0 1 1-20 0 10 10 0 0 1 20 0Z",
};

const POSITIONS = {
  "top-right": "top-4 right-4 flex-col",
  "bottom-right": "bottom-4 right-4 flex-col-reverse",
  "bottom-center": "bottom-4 left-1/2 -translate-x-1/2 flex-col-reverse",
};

/**
 * A notification stack: toasts slide in, auto-dismiss with a countdown bar,
 * and pause while hovered or focused (WCAG 2.2.1). Announced politely.
 * The stack is placed inside the nearest positioned ancestor.
 */
export function ToastStack({
  triggerLabel = toastStackDefaults.triggerLabel,
  title = toastStackDefaults.title,
  message = toastStackDefaults.message,
  variant = toastStackDefaults.variant,
  duration = toastStackDefaults.duration,
  position = toastStackDefaults.position,
  showProgress = toastStackDefaults.showProgress,
  accentColor = toastStackDefaults.accentColor,
  backgroundColor = toastStackDefaults.backgroundColor,
  textColor = toastStackDefaults.textColor,
  borderRadius = toastStackDefaults.borderRadius,
  className = "",
  style,
  ...props
}: ToastStackProps) {
  const [toasts, setToasts] = useState<Toast[]>([]);
  const [paused, setPaused] = useState(false);
  const nextId = useRef(1);

  function show() {
    const toast = { id: nextId.current++, createdAt: Date.now() };
    // Keep at most three on screen.
    setToasts((current) => [...current, toast].slice(-3));
  }

  function dismiss(id: number) {
    setToasts((current) => current.filter((toast) => toast.id !== id));
  }

  // Auto-dismiss the oldest toast, unless the stack is hovered or focused.
  useEffect(() => {
    if (paused || toasts.length === 0) return;
    const timer = setTimeout(() => dismiss(toasts[0].id), duration);
    return () => clearTimeout(timer);
  }, [toasts, paused, duration]);

  return (
    <div
      {...props}
      // The trigger sits on the opposite edge from the toasts, so they never cover it.
      className={`relative flex min-h-80 w-full justify-center p-6 ${position.startsWith("top") ? "items-end" : "items-start"} ${className}`}
      style={style}
    >
      <button
        type="button"
        onClick={show}
        className="cursor-pointer rounded-lg border px-4 py-2 text-sm font-medium shadow-sm transition-colors hover:opacity-90 focus-visible:outline-2 focus-visible:outline-offset-2"
        style={{ backgroundColor, color: textColor, borderColor: "rgb(0 0 0 / 0.1)", outlineColor: accentColor }}
      >
        {triggerLabel}
      </button>

      <section
        aria-label="Notifications"
        aria-live="polite"
        onPointerEnter={() => setPaused(true)}
        onPointerLeave={() => setPaused(false)}
        onFocus={() => setPaused(true)}
        onBlur={() => setPaused(false)}
        className={`absolute z-50 flex w-[min(22rem,calc(100%-2rem))] gap-2 ${POSITIONS[position]}`}
      >
        {toasts.map((toast) => (
          <div
            key={toast.id}
            role="status"
            className="relative overflow-hidden border shadow-lg transition-[opacity,transform] duration-300 ease-out starting:translate-y-2 starting:opacity-0 motion-reduce:transition-none"
            style={{ backgroundColor, color: textColor, borderRadius, borderColor: "rgb(0 0 0 / 0.08)" }}
          >
            <div className="flex gap-3 p-3.5 pr-10">
              <svg viewBox="0 0 24 24" width="20" height="20" aria-hidden="true" className="mt-0.5 shrink-0" fill="none" stroke={accentColor} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                <path d={ICONS[variant]} />
              </svg>
              <div className="min-w-0">
                <p className="text-sm font-semibold">{title}</p>
                {message && <p className="mt-0.5 text-sm opacity-80">{message}</p>}
              </div>
            </div>
            <button
              type="button"
              onClick={() => dismiss(toast.id)}
              aria-label="Dismiss notification"
              className="absolute top-2.5 right-2.5 grid size-6 cursor-pointer place-items-center rounded-md opacity-60 transition-opacity hover:opacity-100 focus-visible:outline-2"
              style={{ outlineColor: accentColor }}
            >
              <svg viewBox="0 0 24 24" width="14" height="14" aria-hidden="true" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round">
                <path d="M18 6 6 18M6 6l12 12" />
              </svg>
            </button>
            {showProgress && toast.id === toasts[0].id && (
              <span
                aria-hidden="true"
                key={`${toast.id}-${paused}`}
                className="absolute bottom-0 left-0 h-0.5 w-full origin-left"
                style={{
                  backgroundColor: accentColor,
                  animation: paused ? "none" : `toast-countdown ${duration}ms linear forwards`,
                }}
              />
            )}
          </div>
        ))}
      </section>
      {/* Keyframes for the countdown bar, scoped by a unique name. */}
      <style>{"@keyframes toast-countdown{from{transform:scaleX(1)}to{transform:scaleX(0)}}"}</style>
    </div>
  );
}
