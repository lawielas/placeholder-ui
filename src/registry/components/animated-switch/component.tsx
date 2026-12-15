"use client";

import { useId, useState, type ComponentPropsWithoutRef } from "react";

export type AnimatedSwitchConfig = {
  label: string;
  showLabel: boolean;
  labelPosition: "left" | "right";
  defaultChecked: boolean;
  onColor: string;
  offColor: string;
  thumbColor: string;
  labelColor: string;
  size: number;
  animate: boolean;
  duration: number;
  easing: "spring" | "smooth" | "linear";
};

export const animatedSwitchDefaults: AnimatedSwitchConfig = {
  // @pui-defaults-start
  label: "Enable notifications",
  showLabel: true,
  labelPosition: "right",
  defaultChecked: true,
  onColor: "#6D28D9",
  offColor: "#D4D4D8",
  thumbColor: "#FFFFFF",
  labelColor: "#18181B",
  size: 28,
  animate: true,
  duration: 300,
  easing: "spring",
  // @pui-defaults-end
};

const EASINGS = {
  spring: "cubic-bezier(0.34, 1.56, 0.64, 1)",
  smooth: "cubic-bezier(0.4, 0, 0.2, 1)",
  linear: "linear",
};

type AnimatedSwitchProps = Partial<AnimatedSwitchConfig> &
  Omit<ComponentPropsWithoutRef<"button">, "onChange"> & {
    /** Controlled state. Omit to let the switch manage its own state. */
    checked?: boolean;
    onCheckedChange?: (checked: boolean) => void;
  };

export function AnimatedSwitch({
  label = animatedSwitchDefaults.label,
  showLabel = animatedSwitchDefaults.showLabel,
  labelPosition = animatedSwitchDefaults.labelPosition,
  defaultChecked = animatedSwitchDefaults.defaultChecked,
  onColor = animatedSwitchDefaults.onColor,
  offColor = animatedSwitchDefaults.offColor,
  thumbColor = animatedSwitchDefaults.thumbColor,
  labelColor = animatedSwitchDefaults.labelColor,
  size = animatedSwitchDefaults.size,
  animate = animatedSwitchDefaults.animate,
  duration = animatedSwitchDefaults.duration,
  easing = animatedSwitchDefaults.easing,
  checked: checkedProp,
  onCheckedChange,
  className = "",
  onClick,
  disabled,
  ...props
}: AnimatedSwitchProps) {
  const labelId = useId();
  const [internalChecked, setInternalChecked] = useState(defaultChecked);
  const checked = checkedProp ?? internalChecked;

  const inset = Math.round(size / 9);
  const thumbSize = size - inset * 2;
  const width = Math.round(size * 1.8);
  const travel = width - thumbSize - inset * 2;

  const transition = animate
    ? `${duration}ms ${EASINGS[easing]}`
    : "0ms";

  return (
    <span
      className={`inline-flex items-center gap-3 ${
        labelPosition === "left" ? "flex-row-reverse" : ""
      } ${disabled ? "opacity-50" : ""} ${className}`}
    >
      <button
        {...props}
        type="button"
        role="switch"
        aria-checked={checked}
        aria-labelledby={showLabel ? labelId : undefined}
        aria-label={showLabel ? undefined : label}
        disabled={disabled}
        onClick={(event) => {
          onClick?.(event);
          if (event.defaultPrevented) return;
          const next = !checked;
          if (checkedProp === undefined) setInternalChecked(next);
          onCheckedChange?.(next);
        }}
        className="relative shrink-0 cursor-pointer rounded-full transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 disabled:cursor-not-allowed motion-reduce:transition-none"
        style={{
          width,
          height: size,
          backgroundColor: checked ? onColor : offColor,
          outlineColor: onColor,
          transitionDuration: animate ? `${duration}ms` : "0ms",
        }}
      >
        <span
          aria-hidden="true"
          className="absolute rounded-full shadow-sm motion-reduce:transition-none"
          style={{
            top: inset,
            left: inset,
            width: thumbSize,
            height: thumbSize,
            backgroundColor: thumbColor,
            transform: `translateX(${checked ? travel : 0}px)`,
            transition: `transform ${transition}`,
          }}
        />
      </button>

      {showLabel && (
        <span
          id={labelId}
          className="text-sm font-medium select-none"
          style={{ color: labelColor }}
        >
          {label}
        </span>
      )}
    </span>
  );
}
