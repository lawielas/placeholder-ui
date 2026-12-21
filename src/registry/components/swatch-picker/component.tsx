"use client";

import { useId, useState, type FieldsetHTMLAttributes } from "react";

export type SwatchPickerConfig = {
  label: string;
  swatches: { name: string; hex: string }[];
  defaultIndex: number;
  shape: "circle" | "rounded";
  size: number;
  showName: boolean;
  textColor: string;
  ringColor: string;
};

export const swatchPickerDefaults: SwatchPickerConfig = {
  // @pui-defaults-start
  label: "Color",
  swatches: [
    { name: "Violet", hex: "#7C3AED" },
    { name: "Ocean", hex: "#0284C7" },
    { name: "Emerald", hex: "#059669" },
    { name: "Sunflower", hex: "#FACC15" },
    { name: "Coral", hex: "#F97316" },
    { name: "Rose", hex: "#E11D48" },
    { name: "Graphite", hex: "#44403C" },
    { name: "Snow", hex: "#F5F5F4" },
  ],
  defaultIndex: 1,
  shape: "circle",
  size: 36,
  showName: true,
  textColor: "#1C1917",
  ringColor: "#1C1917",
  // @pui-defaults-end
};

type SwatchPickerProps = Partial<SwatchPickerConfig> &
  Omit<FieldsetHTMLAttributes<HTMLFieldSetElement>, "onChange"> & {
    /** Form field name, so the choice submits with a form. */
    name?: string;
    onChange?: (color: { name: string; hex: string }) => void;
  };

/** Swatches with a name (empty ones are skipped). */
function parseSwatches(source: { name: string; hex: string }[]) {
  return source.filter((swatch) => swatch.name.trim()).map((swatch) => ({ name: swatch.name.trim(), hex: swatch.hex.toUpperCase() }));
}

/** Dark or light check mark, whichever stands out on the swatch (WCAG luminance). */
function checkColor(hex: string) {
  const [r, g, b] = [1, 3, 5].map((start) => {
    const channel = parseInt(hex.slice(start, start + 2), 16) / 255;
    return channel <= 0.03928 ? channel / 12.92 : ((channel + 0.055) / 1.055) ** 2.4;
  });
  const luminance = 0.2126 * r + 0.7152 * g + 0.0722 * b;
  return luminance > 0.179 ? "#1C1917" : "#FFFFFF";
}

/**
 * Pick a color from swatches. Underneath it's a fieldset of native radio
 * inputs: Tab reaches the group, arrow keys change the color, and each
 * swatch is named ("Violet"). The selected swatch gets a ring and a check
 * mark that turns dark or light to stay visible on any color.
 */
export function SwatchPicker({
  label = swatchPickerDefaults.label,
  swatches: swatchesText = swatchPickerDefaults.swatches,
  defaultIndex = swatchPickerDefaults.defaultIndex,
  shape = swatchPickerDefaults.shape,
  size = swatchPickerDefaults.size,
  showName = swatchPickerDefaults.showName,
  textColor = swatchPickerDefaults.textColor,
  ringColor = swatchPickerDefaults.ringColor,
  name,
  onChange,
  className = "",
  style,
  ...props
}: SwatchPickerProps) {
  const fallbackName = useId();
  const swatches = parseSwatches(swatchesText);
  const [selected, setSelected] = useState(Math.min(Math.max(defaultIndex - 1, 0), Math.max(swatches.length - 1, 0)));
  const current = swatches[selected];
  const radius = shape === "circle" ? "9999px" : `${Math.round(size / 4)}px`;

  return (
    <fieldset {...props} className={`m-0 min-w-0 border-0 p-0 ${className}`} style={{ color: textColor, ...style }}>
      <legend className="mb-3 flex items-baseline gap-2 p-0 text-sm font-semibold">
        {label}
        {showName && current && (
          <span aria-hidden="true" className="font-normal opacity-80">
            {current.name}
          </span>
        )}
      </legend>
      <div className="flex flex-wrap gap-3">
        {swatches.map((swatch, index) => {
          const checked = index === selected;
          return (
            <label key={`${swatch.hex}-${index}`} className="relative cursor-pointer">
              <input
                type="radio"
                name={name ?? fallbackName}
                value={swatch.hex}
                checked={checked}
                onChange={() => {
                  setSelected(index);
                  onChange?.(swatch);
                }}
                className="peer sr-only"
              />
              <span className="sr-only">{swatch.name}</span>
              <span
                aria-hidden="true"
                className={`grid place-items-center border border-black/15 transition-[scale,box-shadow] duration-200 peer-focus-visible:outline-2 peer-focus-visible:outline-offset-4 motion-reduce:transition-none ${
                  checked ? "scale-110" : "hover:scale-105"
                }`}
                style={{
                  width: size,
                  height: size,
                  borderRadius: radius,
                  backgroundColor: swatch.hex,
                  boxShadow: checked ? `0 0 0 2px #FFFFFF, 0 0 0 4px ${ringColor}` : undefined,
                  outlineColor: ringColor,
                }}
              >
                <svg
                  viewBox="0 0 24 24"
                  width={size * 0.5}
                  height={size * 0.5}
                  fill="none"
                  stroke={checkColor(swatch.hex)}
                  strokeWidth="3"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  className={`transition-[opacity,scale] duration-200 motion-reduce:transition-none ${checked ? "scale-100 opacity-100" : "scale-50 opacity-0"}`}
                >
                  <path d="m5 12.5 4.5 4.5L19 7.5" />
                </svg>
              </span>
            </label>
          );
        })}
      </div>
    </fieldset>
  );
}
