import type { ComponentPropsWithoutRef } from "react";

export type FieldColors = {
  backgroundColor: string;
  textColor: string;
  mutedColor: string;
  accentColor: string;
  borderColor: string;
  errorColor: string;
};

/** Good enough to catch typos; only sending a message proves an address works. */
export function looksLikeEmail(text: string) {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(text.trim());
}

type FieldProps = Pick<ComponentPropsWithoutRef<"input">, "type" | "autoComplete" | "defaultValue"> & {
  id: string;
  name: string;
  label: string;
  colors: FieldColors;
  radius: number;
  error?: string;
  optional?: boolean;
  /** A textarea this many lines tall instead of a single line. */
  rows?: number;
  /** A select with these choices instead of a text field. */
  options?: string[];
  className?: string;
};

/** A labelled form field whose error is tied to it, so screen readers read both. */
export function Field({ id, name, label, colors, radius, error, optional, rows, options, className = "", type = "text", autoComplete, defaultValue }: FieldProps) {
  const shared = {
    id,
    name,
    autoComplete,
    defaultValue,
    "aria-required": optional ? undefined : true,
    "aria-invalid": error ? true : undefined,
    "aria-describedby": error ? `${id}-error` : undefined,
    className: "mt-1.5 block min-h-11 w-full border px-3 py-2.5 text-sm focus-visible:outline-2 focus-visible:outline-offset-1",
    style: {
      backgroundColor: colors.backgroundColor,
      color: colors.textColor,
      borderColor: error ? colors.errorColor : colors.borderColor,
      outlineColor: colors.accentColor,
      borderRadius: radius,
    },
  };
  return (
    <div className={className}>
      <label htmlFor={id} className="block text-sm font-medium">
        {label}
        {optional && (
          <span className="font-normal" style={{ color: colors.mutedColor }}>
            {" "}
            (optional)
          </span>
        )}
      </label>
      {options ? (
        <select {...shared}>
          {options.map((option) => (
            <option key={option}>{option}</option>
          ))}
        </select>
      ) : rows ? (
        <textarea {...shared} rows={rows} />
      ) : (
        <input {...shared} type={type} />
      )}
      {error && (
        <p id={`${id}-error`} className="mt-1.5 text-sm" style={{ color: colors.errorColor }}>
          {error}
        </p>
      )}
    </div>
  );
}
