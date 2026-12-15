"use client";

import { useEffect, useState, type ComponentPropsWithoutRef } from "react";

export type AlertConfig = {
  title: string;
  message: string;
  variant: "info" | "success" | "warning" | "error";
  showIcon: boolean;
  dismissible: boolean;
  reappearAfter: number;
  accentColor: string;
  backgroundColor: string;
  textColor: string;
  borderRadius: number;
};

export const alertDefaults: AlertConfig = {
  // @pui-defaults-start
  title: "Heads up",
  message: "Your changes are saved automatically. You can keep editing at any time.",
  variant: "info",
  showIcon: true,
  dismissible: true,
  reappearAfter: 3,
  accentColor: "#2563EB",
  backgroundColor: "#EFF6FF",
  textColor: "#1E3A8A",
  borderRadius: 12,
  // @pui-defaults-end
};

const ICONS = {
  info: "M12 16v-4m0-4h.01M22 12a10 10 0 1 1-20 0 10 10 0 0 1 20 0Z",
  success: "m9 12 2 2 4-4m7 2a10 10 0 1 1-20 0 10 10 0 0 1 20 0Z",
  warning: "M12 9v4m0 4h.01M10.3 3.9 1.8 18a2 2 0 0 0 1.7 3h17a2 2 0 0 0 1.7-3L13.7 3.9a2 2 0 0 0-3.4 0Z",
  error: "m15 9-6 6m0-6 6 6m7-3a10 10 0 1 1-20 0 10 10 0 0 1 20 0Z",
};

type AlertProps = Partial<AlertConfig> &
  Omit<ComponentPropsWithoutRef<"div">, "title"> & {
    onDismiss?: () => void;
  };

export function Alert({
  title = alertDefaults.title,
  message = alertDefaults.message,
  variant = alertDefaults.variant,
  showIcon = alertDefaults.showIcon,
  dismissible = alertDefaults.dismissible,
  reappearAfter = alertDefaults.reappearAfter,
  accentColor = alertDefaults.accentColor,
  backgroundColor = alertDefaults.backgroundColor,
  textColor = alertDefaults.textColor,
  borderRadius = alertDefaults.borderRadius,
  onDismiss,
  className = "",
  children,
  style,
  ...props
}: AlertProps) {
  const [open, setOpen] = useState(true);

  // Bring a dismissed alert back after `reappearAfter` seconds (0 = never).
  useEffect(() => {
    if (open || reappearAfter <= 0) return;
    const timeout = setTimeout(() => setOpen(true), reappearAfter * 1000);
    return () => clearTimeout(timeout);
  }, [open, reappearAfter]);

  if (!open) return null;

  // Errors and warnings interrupt; info and success are announced politely.
  const urgent = variant === "error" || variant === "warning";

  return (
    <div
      {...props}
      role={urgent ? "alert" : "status"}
      className={`flex w-full max-w-md gap-3 p-4 ${className}`}
      style={{
        backgroundColor,
        color: textColor,
        borderRadius,
        border: `1px solid color-mix(in srgb, ${accentColor} 25%, transparent)`,
        borderLeft: `4px solid ${accentColor}`,
        ...style,
      }}
    >
      {showIcon && (
        <svg
          viewBox="0 0 24 24"
          width="20"
          height="20"
          aria-hidden="true"
          className="mt-0.5 shrink-0"
          fill="none"
          stroke={accentColor}
          strokeWidth="2"
          strokeLinecap="round"
          strokeLinejoin="round"
        >
          <path d={ICONS[variant]} />
        </svg>
      )}

      <div className="min-w-0 flex-1 space-y-1">
        {title && <p className="text-sm font-semibold">{title}</p>}
        {message && <p className="text-sm leading-relaxed opacity-90">{message}</p>}
        {children}
      </div>

      {dismissible && (
        <button
          type="button"
          aria-label="Dismiss"
          onClick={() => {
            setOpen(false);
            onDismiss?.();
          }}
          className="-m-1 size-7 shrink-0 cursor-pointer rounded-md p-1 opacity-70 transition-opacity hover:opacity-100 focus-visible:outline-2"
          style={{ outlineColor: accentColor }}
        >
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" aria-hidden="true">
            <path d="M18 6 6 18M6 6l12 12" />
          </svg>
        </button>
      )}
    </div>
  );
}
