"use client";

import { useId, useState, type ComponentPropsWithoutRef } from "react";

export type StarRatingConfig = {
  label: string;
  max: number;
  defaultValue: number;
  icon: "star" | "heart";
  size: number;
  activeColor: string;
  inactiveColor: string;
  labelColor: string;
  showValue: boolean;
};

export const starRatingDefaults: StarRatingConfig = {
  // @pui-defaults-start
  label: "Rate your experience",
  max: 5,
  defaultValue: 4,
  icon: "star",
  size: 32,
  activeColor: "#F59E0B",
  inactiveColor: "#D6D3D1",
  labelColor: "#44403C",
  showValue: true,
  // @pui-defaults-end
};

type StarRatingProps = Partial<StarRatingConfig> &
  Omit<ComponentPropsWithoutRef<"fieldset">, "onChange"> & {
    name?: string;
    onChange?: (value: number) => void;
  };

const PATHS = {
  star: "M12 2.8l2.85 5.78 6.38.93-4.62 4.5 1.09 6.35L12 17.36l-5.7 3 1.09-6.35-4.62-4.5 6.38-.93z",
  heart: "M12 20.5s-7.5-4.6-9.4-9.3C1.3 7.9 3.4 4.5 6.9 4.5c2 0 3.6 1.1 5.1 3 1.5-1.9 3.1-3 5.1-3 3.5 0 5.6 3.4 4.3 6.7-1.9 4.7-9.4 9.3-9.4 9.3z",
};

/**
 * Built on native radio buttons, so arrow keys, focus and form submission
 * work out of the box. Hovering previews a rating before you choose it.
 */
export function StarRating({
  label = starRatingDefaults.label,
  max = starRatingDefaults.max,
  defaultValue = starRatingDefaults.defaultValue,
  icon = starRatingDefaults.icon,
  size = starRatingDefaults.size,
  activeColor = starRatingDefaults.activeColor,
  inactiveColor = starRatingDefaults.inactiveColor,
  labelColor = starRatingDefaults.labelColor,
  showValue = starRatingDefaults.showValue,
  name,
  onChange,
  className = "",
  style,
  ...props
}: StarRatingProps) {
  const generatedName = useId();
  const [value, setValue] = useState(Math.min(defaultValue, max));
  const [hover, setHover] = useState(0);
  const shown = hover || value;
  const noun = icon === "heart" ? "heart" : "star";

  return (
    <fieldset {...props} className={className} style={style}>
      <legend className="mb-2 text-sm font-medium" style={{ color: labelColor }}>
        {label}
      </legend>
      <div className="flex items-center gap-3">
        <div className="flex" onPointerLeave={() => setHover(0)}>
          {Array.from({ length: max }, (_, index) => {
            const rating = index + 1;
            const active = rating <= shown;
            return (
              <label key={rating} className="cursor-pointer p-0.5" onPointerEnter={() => setHover(rating)}>
                <input
                  type="radio"
                  name={name ?? generatedName}
                  value={rating}
                  checked={value === rating}
                  onChange={() => {
                    setValue(rating);
                    onChange?.(rating);
                  }}
                  className="peer sr-only"
                />
                <span className="sr-only">
                  {rating} {rating === 1 ? noun : `${noun}s`}
                </span>
                <svg
                  viewBox="0 0 24 24"
                  width={size}
                  height={size}
                  aria-hidden="true"
                  className={`block rounded-md transition-transform duration-200 ease-[cubic-bezier(0.34,1.56,0.64,1)] peer-focus-visible:outline-2 peer-focus-visible:outline-offset-2 motion-reduce:transition-none ${
                    active ? "scale-110" : "scale-100"
                  }`}
                  style={{ outlineColor: activeColor }}
                >
                  <path
                    d={PATHS[icon]}
                    fill={active ? activeColor : inactiveColor}
                    className="transition-colors duration-150"
                  />
                </svg>
              </label>
            );
          })}
        </div>
        {showValue && (
          <span aria-hidden="true" className="text-sm font-medium tabular-nums" style={{ color: labelColor }}>
            {value} / {max}
          </span>
        )}
      </div>
    </fieldset>
  );
}
