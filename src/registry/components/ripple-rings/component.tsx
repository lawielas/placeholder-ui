"use client";

import { useEffect, useRef, type ComponentPropsWithoutRef } from "react";

export type RippleRingsConfig = {
  heading: string;
  subheading: string;
  baseColor: string;
  headingColor: string;
  ringColor: string;
  origin: "center" | "bottom";
  ringCount: number;
  ringWidth: number;
  filled: boolean;
  glow: boolean;
  animate: boolean;
  speed: number;
  height: number;
  borderRadius: number;
};

export const rippleRingsDefaults: RippleRingsConfig = {
  // @pui-defaults-start
  heading: "Ripple Rings",
  subheading: "Rings spread out from the middle, like a drop in still water.",
  baseColor: "#04111F",
  headingColor: "#FFFFFF",
  ringColor: "#38BDF8",
  origin: "center",
  ringCount: 6,
  ringWidth: 1,
  filled: true,
  glow: true,
  animate: true,
  speed: 8,
  height: 400,
  borderRadius: 24,
  // @pui-defaults-end
};

type RippleRingsProps = Partial<RippleRingsConfig> & ComponentPropsWithoutRef<"div">;

/**
 * Rings that grow from a point and fade out, one after another. With
 * reduced motion they stay still, as evenly spaced circles.
 */
export function RippleRings({
  heading = rippleRingsDefaults.heading,
  subheading = rippleRingsDefaults.subheading,
  baseColor = rippleRingsDefaults.baseColor,
  headingColor = rippleRingsDefaults.headingColor,
  ringColor = rippleRingsDefaults.ringColor,
  origin = rippleRingsDefaults.origin,
  ringCount = rippleRingsDefaults.ringCount,
  ringWidth = rippleRingsDefaults.ringWidth,
  filled = rippleRingsDefaults.filled,
  glow = rippleRingsDefaults.glow,
  animate = rippleRingsDefaults.animate,
  speed = rippleRingsDefaults.speed,
  height = rippleRingsDefaults.height,
  borderRadius = rippleRingsDefaults.borderRadius,
  className = "",
  children,
  style,
  ...props
}: RippleRingsProps) {
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const root = ref.current;
    if (!animate || !root) return;
    if (window.matchMedia?.("(prefers-reduced-motion: reduce)").matches) return;

    const rings = Array.from(root.querySelectorAll<HTMLElement>("[data-ring]"));
    const duration = speed * 1000;
    const animations = rings.flatMap((ring, index) =>
      typeof ring.animate === "function"
        ? [
            ring.animate(
              [
                { transform: "translate(-50%, -50%) scale(0)", opacity: 0 },
                { opacity: 1, offset: 0.05 },
                { transform: "translate(-50%, -50%) scale(1)", opacity: 0 },
              ],
              { duration, delay: -(duration * index) / rings.length, iterations: Infinity, easing: "linear" },
            ),
          ]
        : [],
    );
    return () => animations.forEach((animation) => animation.cancel());
  }, [animate, speed, ringCount]);

  const point = origin === "center" ? { left: "50%", top: "50%" } : { left: "50%", top: "100%" };

  return (
    <div
      {...props}
      ref={ref}
      className={`relative isolate flex w-full items-center justify-center overflow-hidden ${className}`}
      style={{ minHeight: height, backgroundColor: baseColor, borderRadius, ...style }}
    >
      {Array.from({ length: ringCount }, (_, index) => {
        const still = (index + 1) / ringCount;
        return (
          <span
            key={index}
            data-ring=""
            aria-hidden="true"
            className="pointer-events-none absolute -z-10 aspect-square w-[130%] rounded-full"
            style={{
              ...point,
              transform: `translate(-50%, -50%) scale(${still})`,
              opacity: 1 - still * 0.85,
              border: `${ringWidth}px solid ${ringColor}`,
              background: filled ? `radial-gradient(circle, transparent 55%, color-mix(in srgb, ${ringColor} 14%, transparent))` : undefined,
            }}
          />
        );
      })}
      {glow && (
        <span
          aria-hidden="true"
          className="pointer-events-none absolute -z-10 aspect-square w-[45%] rounded-full"
          style={{
            ...point,
            transform: "translate(-50%, -50%)",
            background: `radial-gradient(circle, color-mix(in srgb, ${ringColor} 35%, transparent), transparent 65%)`,
          }}
        />
      )}

      <div className="px-6 text-center" style={{ color: headingColor }}>
        {children ?? (
          <>
            <p className="text-4xl font-semibold tracking-tight">{heading}</p>
            {subheading && <p className="mt-2 text-sm opacity-85">{subheading}</p>}
          </>
        )}
      </div>
    </div>
  );
}
