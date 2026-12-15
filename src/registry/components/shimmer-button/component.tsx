"use client";

import { useEffect, useRef, type ComponentPropsWithoutRef } from "react";

export type ShimmerButtonConfig = {
  label: string;
  backgroundColor: string;
  textColor: string;
  shimmerColor: string;
  duration: number;
  borderRadius: number;
  paddingX: number;
  paddingY: number;
  fontSize: number;
};

export const shimmerButtonDefaults: ShimmerButtonConfig = {
  // @pui-defaults-start
  label: "Shimmer",
  backgroundColor: "#0C0A09",
  textColor: "#FFFFFF",
  shimmerColor: "#FFFFFF",
  duration: 2500,
  borderRadius: 12,
  paddingX: 28,
  paddingY: 12,
  fontSize: 15,
  // @pui-defaults-end
};

type ShimmerButtonProps = Partial<ShimmerButtonConfig> &
  ComponentPropsWithoutRef<"button">;

export function ShimmerButton({
  label = shimmerButtonDefaults.label,
  backgroundColor = shimmerButtonDefaults.backgroundColor,
  textColor = shimmerButtonDefaults.textColor,
  shimmerColor = shimmerButtonDefaults.shimmerColor,
  duration = shimmerButtonDefaults.duration,
  borderRadius = shimmerButtonDefaults.borderRadius,
  paddingX = shimmerButtonDefaults.paddingX,
  paddingY = shimmerButtonDefaults.paddingY,
  fontSize = shimmerButtonDefaults.fontSize,
  className = "",
  children,
  style,
  type = "button",
  ...props
}: ShimmerButtonProps) {
  const shimmerRef = useRef<HTMLSpanElement>(null);

  // Web Animations API: no CSS keyframes needed in the host app.
  useEffect(() => {
    const element = shimmerRef.current;
    if (!element || typeof element.animate !== "function") return;
    if (window.matchMedia?.("(prefers-reduced-motion: reduce)").matches) return;

    const animation = element.animate(
      [{ transform: "translateX(-100%)" }, { transform: "translateX(100%)" }],
      { duration, iterations: Infinity, easing: "ease-in-out" },
    );
    return () => animation.cancel();
  }, [duration]);

  return (
    <button
      {...props}
      type={type}
      className={`relative inline-flex cursor-pointer items-center justify-center overflow-hidden font-semibold transition-transform duration-150 active:scale-[0.98] focus-visible:outline-2 focus-visible:outline-offset-4 disabled:cursor-not-allowed disabled:opacity-50 motion-reduce:transition-none ${className}`}
      style={{
        backgroundColor,
        color: textColor,
        borderRadius,
        padding: `${paddingY}px ${paddingX}px`,
        fontSize,
        boxShadow: `inset 0 0 0 1px color-mix(in srgb, ${shimmerColor} 15%, transparent)`,
        ...style,
      }}
    >
      <span
        ref={shimmerRef}
        aria-hidden="true"
        className="pointer-events-none absolute inset-0"
        style={{
          // Start off-screen via transform (not Tailwind's translate utility,
          // which would add to the animation's offset).
          transform: "translateX(-100%)",
          background: `linear-gradient(110deg, transparent 35%, color-mix(in srgb, ${shimmerColor} 35%, transparent) 50%, transparent 65%)`,
        }}
      />
      <span className="relative">{children ?? (label.trim() || "Button")}</span>
    </button>
  );
}
