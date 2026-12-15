"use client";

import { useId, type ComponentPropsWithoutRef, type CSSProperties } from "react";

export type FloatingLabelInputConfig = {
  label: string;
  type: "text" | "email" | "password" | "search";
  helperText: string;
  accentColor: string;
  borderColor: string;
  backgroundColor: string;
  textColor: string;
  labelColor: string;
  borderRadius: number;
  width: number;
};

export const floatingLabelInputDefaults: FloatingLabelInputConfig = {
  // @pui-defaults-start
  label: "Email address",
  type: "email",
  helperText: "We'll never share your email.",
  accentColor: "#6D28D9",
  borderColor: "#D6D3D1",
  backgroundColor: "#FFFFFF",
  textColor: "#0C0A09",
  labelColor: "#6B6866",
  borderRadius: 10,
  width: 320,
  // @pui-defaults-end
};

type FloatingLabelInputProps = Partial<FloatingLabelInputConfig> &
  Omit<ComponentPropsWithoutRef<"input">, "type" | "placeholder">;

/**
 * The label floats using the :placeholder-shown trick, so no JavaScript
 * runs while typing. Colors flow through CSS variables so the Tailwind
 * classes stay static.
 */
export function FloatingLabelInput({
  label = floatingLabelInputDefaults.label,
  type = floatingLabelInputDefaults.type,
  helperText = floatingLabelInputDefaults.helperText,
  accentColor = floatingLabelInputDefaults.accentColor,
  borderColor = floatingLabelInputDefaults.borderColor,
  backgroundColor = floatingLabelInputDefaults.backgroundColor,
  textColor = floatingLabelInputDefaults.textColor,
  labelColor = floatingLabelInputDefaults.labelColor,
  borderRadius = floatingLabelInputDefaults.borderRadius,
  width = floatingLabelInputDefaults.width,
  id,
  className = "",
  style,
  ...props
}: FloatingLabelInputProps) {
  const generatedId = useId();
  const inputId = id ?? generatedId;
  const helperId = `${inputId}-helper`;

  return (
    <div
      className={`w-full ${className}`}
      style={
        {
          maxWidth: width,
          "--fl-accent": accentColor,
          "--fl-border": borderColor,
          "--fl-label": labelColor,
          ...style,
        } as CSSProperties
      }
    >
      <div className="relative">
        <input
          {...props}
          id={inputId}
          type={type}
          placeholder=" "
          aria-describedby={helperText ? helperId : undefined}
          className="peer block h-14 w-full border border-[var(--fl-border)] px-3.5 pt-5 pb-1.5 text-[15px] outline-none transition-colors focus:border-[var(--fl-accent)] focus:ring-3 focus:ring-[color-mix(in_srgb,var(--fl-accent)_20%,transparent)] disabled:cursor-not-allowed disabled:opacity-60 motion-reduce:transition-none"
          style={{ backgroundColor, color: textColor, borderRadius }}
        />
        <label
          htmlFor={inputId}
          className="pointer-events-none absolute top-2 left-3.5 origin-left text-xs font-medium text-[var(--fl-label)] transition-all duration-150 peer-placeholder-shown:top-1/2 peer-placeholder-shown:-translate-y-1/2 peer-placeholder-shown:text-[15px] peer-placeholder-shown:font-normal peer-focus:top-2 peer-focus:translate-y-0 peer-focus:text-xs peer-focus:font-medium peer-focus:text-[var(--fl-accent)] motion-reduce:transition-none"
        >
          {label}
        </label>
      </div>

      {helperText && (
        <p id={helperId} className="mt-1.5 px-1 text-xs" style={{ color: labelColor }}>
          {helperText}
        </p>
      )}
    </div>
  );
}
