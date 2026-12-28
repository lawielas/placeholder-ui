"use client";

import { useId, useState, type ComponentPropsWithoutRef, type CSSProperties, type KeyboardEvent } from "react";

import { Icon } from "../../shared/parts/icon";

export type NumberStepperConfig = {
  label: string;
  hint: string;
  start: number;
  min: number;
  max: number;
  step: number;
  unit: string;
  size: "small" | "medium" | "large";
  surfaceColor: string;
  textColor: string;
  mutedColor: string;
  accentColor: string;
  onAccentColor: string;
  borderColor: string;
  borderRadius: number;
};

export const numberStepperDefaults: NumberStepperConfig = {
  // @pui-defaults-start
  label: "Guests",
  hint: "Children under 3 don't count.",
  start: 2,
  min: 1,
  max: 12,
  step: 1,
  unit: "",
  size: "medium",
  surfaceColor: "#FFFFFF",
  textColor: "#1C1917",
  mutedColor: "#57534E",
  accentColor: "#1D4ED8",
  onAccentColor: "#FFFFFF",
  borderColor: "#D6D3D1",
  borderRadius: 12,
  // @pui-defaults-end
};

type NumberStepperProps = Partial<NumberStepperConfig> &
  Omit<ComponentPropsWithoutRef<"div">, "onChange"> & {
    /** The number, to control it yourself. */
    value?: number;
    onChange?: (value: number) => void;
    /** Submits the number with a form. */
    name?: string;
  };

const SIZES = { small: "size-9 text-sm", medium: "size-11 text-base", large: "size-14 text-xl" };

/**
 * A number with a button either side. Type it, tap the buttons, or use the
 * keyboard: arrows change it by one step, Page Up and Page Down by ten, Home
 * and End go to the limits. What's typed is only corrected when you leave
 * the field, never while you're typing.
 */
export function NumberStepper({
  label = numberStepperDefaults.label,
  hint = numberStepperDefaults.hint,
  start = numberStepperDefaults.start,
  min = numberStepperDefaults.min,
  max = numberStepperDefaults.max,
  step = numberStepperDefaults.step,
  unit = numberStepperDefaults.unit,
  size = numberStepperDefaults.size,
  surfaceColor = numberStepperDefaults.surfaceColor,
  textColor = numberStepperDefaults.textColor,
  mutedColor = numberStepperDefaults.mutedColor,
  accentColor = numberStepperDefaults.accentColor,
  onAccentColor = numberStepperDefaults.onAccentColor,
  borderColor = numberStepperDefaults.borderColor,
  borderRadius = numberStepperDefaults.borderRadius,
  value,
  onChange,
  name,
  className = "",
  style,
  ...props
}: NumberStepperProps) {
  const id = useId();
  const [inner, setInner] = useState<number | null>(null);
  const [draft, setDraft] = useState<string | null>(null);

  const decimals = (String(step).split(".")[1] ?? "").length;
  // Rounded to the step's decimals, so 0.1 + 0.2 is 0.3.
  const fit = (number: number) => Number(Math.min(max, Math.max(min, number)).toFixed(Math.max(decimals, 0)));
  const current = fit(value ?? inner ?? start);

  function set(next: number) {
    const fitted = fit(next);
    setDraft(null);
    setInner(fitted);
    if (fitted !== current) onChange?.(fitted);
  }

  function commit() {
    if (draft === null) return;
    const typed = Number(draft.replace(",", "."));
    if (draft.trim() && Number.isFinite(typed)) set(typed);
    else setDraft(null);
  }

  function onKeyDown(event: KeyboardEvent) {
    const next =
      event.key === "ArrowUp"
        ? current + step
        : event.key === "ArrowDown"
          ? current - step
          : event.key === "PageUp"
            ? current + step * 10
            : event.key === "PageDown"
              ? current - step * 10
              : event.key === "Home"
                ? min
                : event.key === "End"
                  ? max
                  : null;
    if (event.key === "Enter") commit();
    if (next === null) return;
    event.preventDefault();
    set(next);
  }

  const button = `grid ${SIZES[size]} shrink-0 cursor-pointer place-items-center transition-[filter] hover:brightness-110 aria-disabled:cursor-not-allowed aria-disabled:opacity-40 aria-disabled:hover:brightness-100 motion-reduce:transition-none`;
  const arrow = (label: string, d: string, by: number, blocked: boolean) => (
    // The field has the same steps on its arrow keys, so these stay out of the Tab order.
    <button
      type="button"
      tabIndex={-1}
      aria-label={label}
      aria-disabled={blocked || undefined}
      onClick={() => !blocked && set(current + by)}
      className={button}
      style={{ backgroundColor: accentColor, color: onAccentColor, borderRadius: Math.max(0, borderRadius - 3) }}
    >
      <Icon d={d} className="size-4" />
    </button>
  );

  return (
    <div
      {...props}
      className={`inline-flex flex-col items-start ${className}`}
      style={{ "--ns-accent": accentColor, ...style } as CSSProperties}
    >
      <label htmlFor={`${id}-input`} className="mb-1.5 text-sm font-medium" style={{ color: mutedColor }}>
        {label}
      </label>
      <div
        className="flex items-center border p-0.5 focus-within:outline-2 focus-within:outline-offset-1 focus-within:outline-[var(--ns-accent)]"
        style={{ backgroundColor: surfaceColor, color: textColor, borderColor, borderRadius }}
      >
        {arrow(`Less ${label}`, "M5 12h14", -step, current <= min)}
        <span
          className={`flex items-baseline justify-center gap-1 px-1 font-semibold tabular-nums ${size === "large" ? "text-2xl" : "text-base"}`}
        >
          <input
            id={`${id}-input`}
            type="text"
            inputMode={decimals ? "decimal" : "numeric"}
            role="spinbutton"
            autoComplete="off"
            aria-valuenow={current}
            aria-valuemin={min}
            aria-valuemax={max}
            aria-valuetext={unit ? `${current} ${unit}` : undefined}
            aria-describedby={hint ? `${id}-hint` : undefined}
            value={draft ?? String(current)}
            onChange={(event) => setDraft(event.target.value)}
            onBlur={commit}
            onKeyDown={onKeyDown}
            className={`bg-transparent outline-none ${unit ? "text-right" : "text-center"}`}
            style={{ width: `${Math.max(String(min).length, String(max).length, 2) + decimals + 1}ch` }}
          />
          {unit && (
            <span aria-hidden="true" className="text-sm font-normal" style={{ color: mutedColor }}>
              {unit}
            </span>
          )}
        </span>
        {arrow(`More ${label}`, "M5 12h14M12 5v14", step, current >= max)}
      </div>
      {hint && (
        <p id={`${id}-hint`} className="mt-1.5 text-sm" style={{ color: mutedColor }}>
          {hint}
        </p>
      )}
      {name && <input type="hidden" name={name} value={current} />}
    </div>
  );
}
