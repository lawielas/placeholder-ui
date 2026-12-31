"use client";

import { useId, useRef, useState, type ComponentPropsWithoutRef, type CSSProperties, type KeyboardEvent, type PointerEvent } from "react";

export type ColorPickerConfig = {
  label: string;
  color: string;
  swatches: string[];
  areaHeight: number;
  surfaceColor: string;
  textColor: string;
  mutedColor: string;
  borderColor: string;
  borderRadius: number;
};

export const colorPickerDefaults: ColorPickerConfig = {
  // @pui-defaults-start
  label: "Accent color",
  color: "#0EA5E9",
  swatches: ["#EF4444", "#F59E0B", "#22C55E", "#0EA5E9", "#8B5CF6", "#EC4899", "#1C1917"],
  areaHeight: 160,
  surfaceColor: "#FFFFFF",
  textColor: "#1C1917",
  mutedColor: "#57534E",
  borderColor: "#D6D3D1",
  borderRadius: 16,
  // @pui-defaults-end
};

type ColorPickerProps = Partial<ColorPickerConfig> &
  Omit<ComponentPropsWithoutRef<"div">, "onChange" | "color"> & {
    /** Called with "#RRGGBB" on every change. */
    onChange?: (hex: string) => void;
    /** Submits the color with a form. */
    name?: string;
  };

/** Hue 0 to 360, saturation and brightness 0 to 1. */
type Hsv = { h: number; s: number; v: number };

function toHsv(hex: string): Hsv {
  const [r, g, b] = [1, 3, 5].map((start) => parseInt(hex.slice(start, start + 2), 16) / 255);
  const v = Math.max(r, g, b);
  const range = v - Math.min(r, g, b);
  const h = range === 0 ? 0 : v === r ? ((g - b) / range + 6) % 6 : v === g ? (b - r) / range + 2 : (r - g) / range + 4;
  return { h: h * 60, s: v === 0 ? 0 : range / v, v };
}

function toHex({ h, s, v }: Hsv) {
  const channel = (offset: number) => {
    const k = (offset + h / 60) % 6;
    return Math.round((v - v * s * Math.max(0, Math.min(k, 4 - k, 1))) * 255);
  };
  return `#${[5, 3, 1].map((offset) => channel(offset).toString(16).padStart(2, "0")).join("")}`.toUpperCase();
}

/** "#abc", "abc" and "aabbcc" all work; anything else is null. */
function readHex(text: string) {
  const hex = text.trim().replace(/^#/, "");
  if (/^[\da-f]{6}$/i.test(hex)) return `#${hex}`.toUpperCase();
  return /^[\da-f]{3}$/i.test(hex) ? `#${[...hex].map((digit) => digit + digit).join("")}`.toUpperCase() : null;
}

const clamp = (value: number) => Math.min(1, Math.max(0, value));
const percent = (value: number) => Math.round(value * 100);

/**
 * Pick a color by eye, by number or from swatches. The square works with the
 * mouse, touch and the keyboard: Left and Right change the saturation, Up and
 * Down the brightness, with Shift for bigger steps. The hue survives a trip
 * through gray, black or white.
 */
export function ColorPicker({
  label = colorPickerDefaults.label,
  color = colorPickerDefaults.color,
  swatches = colorPickerDefaults.swatches,
  areaHeight = colorPickerDefaults.areaHeight,
  surfaceColor = colorPickerDefaults.surfaceColor,
  textColor = colorPickerDefaults.textColor,
  mutedColor = colorPickerDefaults.mutedColor,
  borderColor = colorPickerDefaults.borderColor,
  borderRadius = colorPickerDefaults.borderRadius,
  onChange,
  name,
  className = "",
  style,
  ...props
}: ColorPickerProps) {
  const id = useId();
  const areaRef = useRef<HTMLDivElement>(null);
  const [hsv, setHsv] = useState<Hsv>(() => toHsv(readHex(color) ?? "#000000"));
  const [draft, setDraft] = useState<string | null>(null);

  // Follow a new `color` from outside, but not our own value coming back.
  const [given, setGiven] = useState(color);
  if (color !== given) {
    setGiven(color);
    const next = readHex(color);
    if (next && next !== toHex(hsv)) setHsv(toHsv(next));
  }

  const hex = toHex(hsv);

  function set(next: Hsv) {
    setHsv(next);
    setDraft(null);
    if (toHex(next) !== hex) onChange?.(toHex(next));
  }

  /** From a color that may have no hue of its own: then keep the one we had. */
  function setFromHex(text: string) {
    const next = toHsv(text);
    set(next.s === 0 ? { ...next, h: hsv.h } : next);
  }

  function follow(event: PointerEvent<HTMLDivElement>) {
    const box = areaRef.current!.getBoundingClientRect();
    set({ ...hsv, s: clamp((event.clientX - box.left) / box.width), v: clamp(1 - (event.clientY - box.top) / box.height) });
  }

  function onKeyDown(event: KeyboardEvent) {
    const by = event.shiftKey ? 0.1 : 0.01;
    const move = { ArrowRight: [by, 0], ArrowLeft: [-by, 0], ArrowUp: [0, by], ArrowDown: [0, -by] }[event.key];
    if (!move) return;
    event.preventDefault();
    set({ ...hsv, s: clamp(hsv.s + move[0]), v: clamp(hsv.v + move[1]) });
  }

  const invalid = draft !== null && draft.trim() !== "" && !readHex(draft);

  return (
    <div
      {...props}
      role="group"
      aria-labelledby={`${id}-label`}
      className={`flex w-full max-w-72 flex-col gap-3 border p-4 ${className}`}
      style={
        {
          backgroundColor: surfaceColor,
          color: textColor,
          borderColor,
          borderRadius,
          "--cp-ring": textColor,
          "--cp-hue": `hsl(${hsv.h.toFixed(1)} 100% 50%)`,
          ...style,
        } as CSSProperties
      }
    >
      <p id={`${id}-label`} className="text-sm font-semibold">
        {label}
      </p>
      <div
        ref={areaRef}
        role="slider"
        tabIndex={0}
        aria-label="Saturation and brightness"
        aria-roledescription="2D slider"
        aria-valuemin={0}
        aria-valuemax={100}
        aria-valuenow={percent(hsv.s)}
        aria-valuetext={`Saturation ${percent(hsv.s)}%, brightness ${percent(hsv.v)}%`}
        onKeyDown={onKeyDown}
        onPointerDown={(event) => {
          event.currentTarget.setPointerCapture?.(event.pointerId);
          follow(event);
        }}
        onPointerMove={(event) => event.buttons > 0 && follow(event)}
        className="relative cursor-crosshair touch-none focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--cp-ring)]"
        style={{
          height: areaHeight,
          borderRadius: Math.max(0, borderRadius - 8),
          backgroundImage: "linear-gradient(to top, #000, transparent), linear-gradient(to right, #fff, var(--cp-hue))",
        }}
      >
        <span
          className="pointer-events-none absolute size-5 -translate-x-1/2 translate-y-1/2 rounded-full border-2 border-white shadow-[0_0_0_1px_rgba(0,0,0,0.5)]"
          style={{ left: `${percent(hsv.s)}%`, bottom: `${percent(hsv.v)}%`, backgroundColor: hex }}
        />
      </div>
      <input
        type="range"
        min={0}
        max={359}
        value={Math.min(359, Math.round(hsv.h))}
        aria-label="Hue"
        aria-valuetext={`${Math.round(hsv.h)} degrees`}
        onChange={(event) => set({ ...hsv, h: Number(event.target.value) })}
        className="h-4 w-full cursor-pointer appearance-none rounded-full focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--cp-ring)] [&::-moz-range-thumb]:size-5 [&::-moz-range-thumb]:rounded-full [&::-moz-range-thumb]:border-2 [&::-moz-range-thumb]:border-white [&::-moz-range-thumb]:bg-[var(--cp-hue)] [&::-moz-range-thumb]:shadow-[0_0_0_1px_rgba(0,0,0,0.5)] [&::-webkit-slider-thumb]:size-5 [&::-webkit-slider-thumb]:appearance-none [&::-webkit-slider-thumb]:rounded-full [&::-webkit-slider-thumb]:border-2 [&::-webkit-slider-thumb]:border-white [&::-webkit-slider-thumb]:bg-[var(--cp-hue)] [&::-webkit-slider-thumb]:shadow-[0_0_0_1px_rgba(0,0,0,0.5)]"
        style={{ backgroundImage: "linear-gradient(to right, #f00, #ff0, #0f0, #0ff, #00f, #f0f, #f00)" }}
      />
      <div className="flex items-center gap-2.5">
        <span
          aria-hidden="true"
          className="size-10 shrink-0 border"
          style={{ backgroundColor: hex, borderColor, borderRadius: Math.min(borderRadius, 10) }}
        />
        <label className="flex min-w-0 flex-1 items-center gap-2 text-sm" style={{ color: mutedColor }}>
          Hex
          <input
            type="text"
            spellCheck={false}
            autoComplete="off"
            maxLength={7}
            value={draft ?? hex}
            aria-invalid={invalid || undefined}
            onChange={(event) => {
              const next = readHex(event.target.value);
              // Three digits may be the start of six: wait until they stop typing.
              if (next && event.target.value.replace("#", "").trim().length === 6) setFromHex(next);
              else setDraft(event.target.value);
            }}
            onBlur={() => {
              const next = draft === null ? null : readHex(draft);
              if (next) setFromHex(next);
              setDraft(null);
            }}
            onKeyDown={(event) =>
              event.key === "Enter" && draft !== null && readHex(draft) && (event.preventDefault(), setFromHex(readHex(draft)!))
            }
            className="h-10 w-full min-w-0 border px-3 font-mono text-sm uppercase focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-[var(--cp-ring)] aria-invalid:border-dashed"
            style={{ backgroundColor: surfaceColor, color: textColor, borderColor, borderRadius: Math.min(borderRadius, 10) }}
          />
        </label>
      </div>
      {swatches.length > 0 && (
        <div role="group" aria-label="Swatches" className="flex flex-wrap gap-2">
          {swatches.map((swatch, index) => (
            <button
              key={`${swatch}-${index}`}
              type="button"
              aria-label={swatch}
              aria-pressed={swatch.toUpperCase() === hex}
              onClick={() => setFromHex(swatch)}
              className="size-7 cursor-pointer rounded-full border outline-offset-2 focus-visible:outline-2 focus-visible:outline-[var(--cp-ring)] aria-pressed:shadow-[0_0_0_2px_var(--cp-surface),0_0_0_4px_var(--cp-ring)]"
              style={{ backgroundColor: swatch, borderColor, "--cp-surface": surfaceColor } as CSSProperties}
            />
          ))}
        </div>
      )}
      {name && <input type="hidden" name={name} value={hex} />}
    </div>
  );
}
