"use client";

import { useId, useState, type ComponentPropsWithoutRef, type CSSProperties } from "react";

export type AutoTextareaConfig = {
  label: string;
  placeholder: string;
  helperText: string;
  maxLength: number;
  showCount: boolean;
  minRows: number;
  maxRows: number;
  surfaceColor: string;
  textColor: string;
  mutedColor: string;
  accentColor: string;
  errorColor: string;
  borderColor: string;
  borderRadius: number;
  width: number;
};

export const autoTextareaDefaults: AutoTextareaConfig = {
  // @pui-defaults-start
  label: "What happened?",
  placeholder: "Tell us what you did and what you expected",
  helperText: "Leave out passwords and card numbers.",
  maxLength: 280,
  showCount: true,
  minRows: 3,
  maxRows: 8,
  surfaceColor: "#FFFFFF",
  textColor: "#1C1917",
  mutedColor: "#78716C",
  accentColor: "#0369A1",
  errorColor: "#B91C1C",
  borderColor: "#D6D3D1",
  borderRadius: 10,
  width: 380,
  // @pui-defaults-end
};

type AutoTextareaProps = Partial<AutoTextareaConfig> &
  Omit<ComponentPropsWithoutRef<"textarea">, "value" | "defaultValue" | "rows"> & {
    value?: string;
    defaultValue?: string;
  };

/**
 * A text box that grows with what's written, up to a number of rows, then
 * scrolls. A hidden copy of the text shares its grid cell and sets the
 * height, so nothing is measured in JavaScript. Going over the limit is
 * allowed and explained, not cut off: a paste never loses words.
 */
export function AutoTextarea({
  label = autoTextareaDefaults.label,
  placeholder = autoTextareaDefaults.placeholder,
  helperText = autoTextareaDefaults.helperText,
  maxLength = autoTextareaDefaults.maxLength,
  showCount = autoTextareaDefaults.showCount,
  minRows = autoTextareaDefaults.minRows,
  maxRows = autoTextareaDefaults.maxRows,
  surfaceColor = autoTextareaDefaults.surfaceColor,
  textColor = autoTextareaDefaults.textColor,
  mutedColor = autoTextareaDefaults.mutedColor,
  accentColor = autoTextareaDefaults.accentColor,
  errorColor = autoTextareaDefaults.errorColor,
  borderColor = autoTextareaDefaults.borderColor,
  borderRadius = autoTextareaDefaults.borderRadius,
  width = autoTextareaDefaults.width,
  value,
  defaultValue = "",
  onChange,
  id,
  className = "",
  style,
  ...props
}: AutoTextareaProps) {
  const generatedId = useId();
  const fieldId = id ?? generatedId;
  const [inner, setInner] = useState(defaultValue);
  const text = value ?? inner;
  const left = maxLength - text.length;
  const over = showCount && left < 0;
  // The same box for the field and its hidden copy, so lines break alike.
  const box = "col-start-1 row-start-1 w-full border px-3.5 py-2.5 text-sm leading-6 break-words whitespace-pre-wrap";
  // 24px a line, plus the padding and border around them.
  const height = (rows: number) => rows * 24 + 22;
  const bounds = { minHeight: height(minRows), maxHeight: height(Math.max(minRows, maxRows)) };

  return (
    <div
      className={`w-full ${className}`}
      style={
        {
          maxWidth: width,
          "--ta-accent": over ? errorColor : accentColor,
          "--ta-border": over ? errorColor : borderColor,
          "--ta-muted": mutedColor,
          ...style,
        } as CSSProperties
      }
    >
      <label htmlFor={fieldId} className="mb-1.5 block text-sm font-medium" style={{ color: mutedColor }}>
        {label}
      </label>
      <div className="grid">
        <div aria-hidden="true" className={`invisible overflow-hidden ${box}`} style={bounds}>
          {/* The trailing space gives a new last line its height. */}
          {text || placeholder}{" "}
        </div>
        <textarea
          {...props}
          id={fieldId}
          rows={minRows}
          placeholder={placeholder}
          value={text}
          aria-invalid={over || undefined}
          aria-describedby={[helperText && `${fieldId}-help`, showCount && `${fieldId}-count`].filter(Boolean).join(" ") || undefined}
          onChange={(event) => {
            setInner(event.target.value);
            onChange?.(event);
          }}
          className={`resize-none border-[var(--ta-border)] outline-none placeholder:text-[var(--ta-muted)] focus:border-[var(--ta-accent)] focus:ring-3 focus:ring-[color-mix(in_srgb,var(--ta-accent)_22%,transparent)] disabled:cursor-not-allowed disabled:opacity-60 ${box}`}
          style={{ ...bounds, backgroundColor: surfaceColor, color: textColor, borderRadius }}
        />
      </div>
      <div className="mt-1.5 flex items-start justify-between gap-4 text-xs" style={{ color: mutedColor }}>
        <span id={`${fieldId}-help`}>{helperText}</span>
        {showCount && (
          <span id={`${fieldId}-count`} className={`shrink-0 tabular-nums ${over ? "font-semibold" : ""}`} style={{ color: over ? errorColor : undefined }}>
            {over ? `${-left} over the limit` : `${left} left`}
          </span>
        )}
      </div>
      {/* Only near the end, so a screen reader isn't interrupted at every key. */}
      <p role="status" className="sr-only">
        {showCount && (over ? "Over the limit" : left <= 20 ? `${left} characters left` : "")}
      </p>
    </div>
  );
}
