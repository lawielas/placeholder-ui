"use client";

import { useId, useState, type ComponentPropsWithoutRef, type CSSProperties } from "react";

export type RadioCard = { title: string; description: string; badge: string };

export type RadioCardsConfig = {
  legend: string;
  options: RadioCard[];
  columns: "one" | "two" | "three";
  surfaceColor: string;
  textColor: string;
  mutedColor: string;
  accentColor: string;
  onAccentColor: string;
  borderColor: string;
  borderRadius: number;
  gap: number;
};

export const radioCardsDefaults: RadioCardsConfig = {
  // @pui-defaults-start
  legend: "How should we deliver it?",
  options: [
    { title: "Standard", description: "Four to six working days", badge: "Free" },
    { title: "Express", description: "Tomorrow, if you order by 3 pm", badge: "$12" },
    { title: "Pick up", description: "Ready in two hours at your nearest store", badge: "Free" },
  ],
  columns: "one",
  surfaceColor: "#FFFFFF",
  textColor: "#1C1917",
  mutedColor: "#78716C",
  accentColor: "#BE123C",
  onAccentColor: "#FFFFFF",
  borderColor: "#D6D3D1",
  borderRadius: 12,
  gap: 10,
  // @pui-defaults-end
};

type RadioCardsProps = Partial<RadioCardsConfig> &
  Omit<ComponentPropsWithoutRef<"fieldset">, "onChange"> & {
    /** The chosen title, to control it yourself. */
    value?: string;
    defaultValue?: string;
    onChange?: (title: string) => void;
    name?: string;
  };

// Columns follow the space the group has, not the window.
const COLUMNS = { one: "", two: "@md:grid-cols-2", three: "@md:grid-cols-2 @2xl:grid-cols-3" };

/**
 * One choice from a few, with room to explain each. Real radio buttons in a
 * fieldset: arrow keys, form submission and screen readers work as they do
 * everywhere, and the whole card is the click target.
 */
export function RadioCards({
  legend = radioCardsDefaults.legend,
  options = radioCardsDefaults.options,
  columns = radioCardsDefaults.columns,
  surfaceColor = radioCardsDefaults.surfaceColor,
  textColor = radioCardsDefaults.textColor,
  mutedColor = radioCardsDefaults.mutedColor,
  accentColor = radioCardsDefaults.accentColor,
  onAccentColor = radioCardsDefaults.onAccentColor,
  borderColor = radioCardsDefaults.borderColor,
  borderRadius = radioCardsDefaults.borderRadius,
  gap = radioCardsDefaults.gap,
  value,
  defaultValue,
  onChange,
  name,
  className = "",
  style,
  ...props
}: RadioCardsProps) {
  const id = useId();
  const [inner, setInner] = useState(defaultValue ?? options[0]?.title);
  const chosen = value ?? inner;

  return (
    <fieldset
      {...props}
      className={`@container m-0 w-full max-w-3xl min-w-0 border-0 p-0 ${className}`}
      style={
        {
          "--rc-accent": accentColor,
          "--rc-border": borderColor,
          "--rc-surface": surfaceColor,
          "--rc-chosen": `color-mix(in srgb, ${accentColor} 7%, ${surfaceColor})`,
          ...style,
        } as CSSProperties
      }
    >
      <legend className="mb-2.5 p-0 text-sm font-semibold" style={{ color: mutedColor }}>
        {legend}
      </legend>
      <div className={`grid ${COLUMNS[columns]}`} style={{ gap }}>
        {options.map((option, index) => (
          <label
            key={`${option.title}-${index}`}
            className="flex cursor-pointer items-start gap-3 border border-[var(--rc-border)] bg-[var(--rc-surface)] p-4 transition-colors hover:border-[var(--rc-accent)] has-checked:border-[var(--rc-accent)] has-checked:bg-[var(--rc-chosen)] has-checked:shadow-[inset_0_0_0_1px_var(--rc-accent)] has-focus-visible:outline-2 has-focus-visible:outline-offset-2 has-focus-visible:outline-[var(--rc-accent)] motion-reduce:transition-none"
            style={{ borderRadius, color: textColor }}
          >
            <input
              type="radio"
              name={name ?? id}
              value={option.title}
              checked={option.title === chosen}
              onChange={() => {
                setInner(option.title);
                onChange?.(option.title);
              }}
              aria-describedby={option.description ? `${id}-${index}` : undefined}
              className="peer sr-only"
            />
            <span
              aria-hidden="true"
              className="mt-0.5 grid size-5 shrink-0 place-items-center rounded-full border-2 border-[var(--rc-border)] peer-checked:border-[var(--rc-accent)] peer-checked:bg-[var(--rc-accent)] peer-checked:*:scale-100"
            >
              <span className="size-2 scale-0 rounded-full transition-transform motion-reduce:transition-none" style={{ backgroundColor: onAccentColor }} />
            </span>
            <span className="min-w-0 flex-1">
              <span className="flex flex-wrap items-baseline justify-between gap-x-3">
                <span className="text-sm font-semibold">{option.title}</span>
                {option.badge && <span className="text-sm font-medium">{option.badge}</span>}
              </span>
              {option.description && (
                <span id={`${id}-${index}`} className="mt-0.5 block text-sm opacity-80">
                  {option.description}
                </span>
              )}
            </span>
          </label>
        ))}
      </div>
    </fieldset>
  );
}
