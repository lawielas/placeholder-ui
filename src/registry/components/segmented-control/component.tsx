"use client";

import { useId, useLayoutEffect, useRef, useState, type ComponentPropsWithoutRef } from "react";

export type SegmentedControlConfig = {
  label: string;
  options: string[];
  defaultIndex: number;
  size: "sm" | "md" | "lg";
  trackColor: string;
  thumbColor: string;
  textColor: string;
  activeTextColor: string;
  borderRadius: number;
  animate: boolean;
};

export const segmentedControlDefaults: SegmentedControlConfig = {
  // @pui-defaults-start
  label: "Billing period",
  options: ["Monthly", "Yearly", "Lifetime"],
  defaultIndex: 0,
  size: "md",
  trackColor: "#F4F4F5",
  thumbColor: "#FFFFFF",
  textColor: "#52525B",
  activeTextColor: "#0C0A09",
  borderRadius: 12,
  animate: true,
  // @pui-defaults-end
};

type SegmentedControlProps = Partial<SegmentedControlConfig> &
  Omit<ComponentPropsWithoutRef<"fieldset">, "onChange"> & {
    name?: string;
    onChange?: (value: string, index: number) => void;
  };

const SIZES = { sm: "px-3 py-1 text-xs", md: "px-4 py-1.5 text-sm", lg: "px-5 py-2.5 text-base" };

/**
 * A sliding pill over native radio buttons: arrow keys, focus and forms
 * work as usual. The pill's position is written directly, without re-rendering.
 */
export function SegmentedControl({
  label = segmentedControlDefaults.label,
  options: optionsText = segmentedControlDefaults.options,
  defaultIndex = segmentedControlDefaults.defaultIndex,
  size = segmentedControlDefaults.size,
  trackColor = segmentedControlDefaults.trackColor,
  thumbColor = segmentedControlDefaults.thumbColor,
  textColor = segmentedControlDefaults.textColor,
  activeTextColor = segmentedControlDefaults.activeTextColor,
  borderRadius = segmentedControlDefaults.borderRadius,
  animate = segmentedControlDefaults.animate,
  name,
  onChange,
  className = "",
  style,
  ...props
}: SegmentedControlProps) {
  const generatedName = useId();
  const options = optionsText.map((option) => option.trim()).filter(Boolean);
  const [selected, setSelected] = useState(Math.min(defaultIndex, options.length - 1));
  const labelsRef = useRef<(HTMLLabelElement | null)[]>([]);
  const thumbRef = useRef<HTMLSpanElement>(null);

  useLayoutEffect(() => {
    const target = labelsRef.current[selected];
    const thumb = thumbRef.current;
    if (!target || !thumb) return;
    const place = () => {
      thumb.style.width = `${target.offsetWidth}px`;
      thumb.style.height = `${target.offsetHeight}px`;
      thumb.style.transform = `translate(${target.offsetLeft}px, ${target.offsetTop}px)`;
      thumb.style.opacity = "1";
    };
    place();
    // Options wrap when there isn't room, so follow them as the width changes.
    if (typeof ResizeObserver === "undefined" || !thumb.parentElement) return;
    const observer = new ResizeObserver(place);
    observer.observe(thumb.parentElement);
    return () => observer.disconnect();
  }, [selected, optionsText, size]);

  return (
    <fieldset {...props} className={`min-w-0 ${className}`} style={style}>
      <legend className="sr-only">{label}</legend>
      <div
        className="relative inline-flex max-w-full flex-wrap p-1"
        style={{ backgroundColor: trackColor, borderRadius: borderRadius + 4 }}
      >
        <span
          ref={thumbRef}
          aria-hidden="true"
          className={`absolute top-0 left-0 opacity-0 shadow-sm ${
            animate ? "transition-[transform,width,height] duration-300 ease-[cubic-bezier(0.34,1.3,0.64,1)] motion-reduce:transition-none" : ""
          }`}
          style={{ backgroundColor: thumbColor, borderRadius }}
        />
        {options.map((option, index) => (
          <label
            key={`${option}-${index}`}
            ref={(element) => {
              labelsRef.current[index] = element;
            }}
            className={`relative z-10 cursor-pointer font-medium whitespace-nowrap transition-colors has-[:focus-visible]:outline-2 has-[:focus-visible]:outline-offset-2 ${SIZES[size]}`}
            style={{ color: index === selected ? activeTextColor : textColor, borderRadius, outlineColor: activeTextColor }}
          >
            <input
              type="radio"
              name={name ?? generatedName}
              value={option}
              checked={index === selected}
              onChange={() => {
                setSelected(index);
                onChange?.(option, index);
              }}
              className="sr-only"
            />
            {option}
          </label>
        ))}
      </div>
    </fieldset>
  );
}
