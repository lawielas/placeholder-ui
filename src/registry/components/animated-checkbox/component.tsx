import { useId, type ComponentPropsWithoutRef, type CSSProperties } from "react";

export type AnimatedCheckboxConfig = {
  label: string;
  description: string;
  defaultChecked: boolean;
  shape: "square" | "rounded" | "circle";
  size: number;
  checkedColor: string;
  checkColor: string;
  borderColor: string;
  labelColor: string;
  duration: number;
};

export const animatedCheckboxDefaults: AnimatedCheckboxConfig = {
  // @pui-defaults-start
  label: "Send me product updates",
  description: "A few emails a month. Unsubscribe anytime.",
  defaultChecked: true,
  shape: "rounded",
  size: 22,
  checkedColor: "#7C3AED",
  checkColor: "#FFFFFF",
  borderColor: "#A8A29E",
  labelColor: "#0C0A09",
  duration: 350,
  // @pui-defaults-end
};

type AnimatedCheckboxProps = Partial<AnimatedCheckboxConfig> &
  Omit<ComponentPropsWithoutRef<"input">, "type" | "size">;

const RADIUS = { square: "3px", rounded: "30%", circle: "50%" };

/**
 * A native checkbox (so forms, keyboard and screen readers just work) with
 * a checkmark that draws itself. Pure CSS: no JavaScript needed.
 */
export function AnimatedCheckbox({
  label = animatedCheckboxDefaults.label,
  description = animatedCheckboxDefaults.description,
  defaultChecked = animatedCheckboxDefaults.defaultChecked,
  shape = animatedCheckboxDefaults.shape,
  size = animatedCheckboxDefaults.size,
  checkedColor = animatedCheckboxDefaults.checkedColor,
  checkColor = animatedCheckboxDefaults.checkColor,
  borderColor = animatedCheckboxDefaults.borderColor,
  labelColor = animatedCheckboxDefaults.labelColor,
  duration = animatedCheckboxDefaults.duration,
  id,
  className = "",
  style,
  ...props
}: AnimatedCheckboxProps) {
  const generatedId = useId();
  const inputId = id ?? generatedId;
  const descriptionId = `${inputId}-description`;

  return (
    <div
      className={`flex items-start gap-3 ${className}`}
      style={
        {
          "--cb-checked": checkedColor,
          "--cb-border": borderColor,
          "--cb-duration": `${duration}ms`,
          ...style,
        } as CSSProperties
      }
    >
      <span className="relative mt-0.5 grid shrink-0 place-items-center" style={{ width: size, height: size }}>
        <input
          {...props}
          id={inputId}
          type="checkbox"
          defaultChecked={defaultChecked}
          aria-describedby={description ? descriptionId : undefined}
          className="peer absolute inset-0 m-0 cursor-pointer appearance-none border-2 border-[var(--cb-border)] transition-[background-color,border-color,transform] duration-200 checked:border-[var(--cb-checked)] checked:bg-[var(--cb-checked)] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--cb-checked)] active:scale-90 disabled:cursor-not-allowed disabled:opacity-50 motion-reduce:transition-none"
          style={{ borderRadius: RADIUS[shape] }}
        />
        <svg
          viewBox="0 0 24 24"
          aria-hidden="true"
          className="pointer-events-none relative size-[70%] peer-checked:[&_path]:[stroke-dashoffset:0]"
        >
          <path
            d="M5 12.5l4.5 4.5L19 7.5"
            fill="none"
            stroke={checkColor}
            strokeWidth="3"
            strokeLinecap="round"
            strokeLinejoin="round"
            className="transition-[stroke-dashoffset] ease-out [stroke-dasharray:24] [stroke-dashoffset:24] [transition-duration:var(--cb-duration)] motion-reduce:transition-none"
          />
        </svg>
      </span>
      <span className="space-y-0.5">
        <label htmlFor={inputId} className="block cursor-pointer text-sm font-medium" style={{ color: labelColor }}>
          {label}
        </label>
        {description && (
          <span id={descriptionId} className="block text-sm opacity-75" style={{ color: labelColor }}>
            {description}
          </span>
        )}
      </span>
    </div>
  );
}
