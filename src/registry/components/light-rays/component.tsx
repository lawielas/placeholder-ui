"use client";

import { useEffect, useRef, type ComponentPropsWithoutRef } from "react";

export type LightRaysConfig = {
  heading: string;
  subheading: string;
  baseColor: string;
  headingColor: string;
  rayColor: string;
  origin: "top" | "top-left" | "center";
  rayCount: number;
  rayWidth: number;
  intensity: number;
  softness: number;
  shimmer: boolean;
  animate: boolean;
  speed: number;
  height: number;
  borderRadius: number;
};

export const lightRaysDefaults: LightRaysConfig = {
  // @pui-defaults-start
  heading: "Light Rays",
  subheading: "Soft beams of light that turn slowly from above.",
  baseColor: "#0A0F1C",
  headingColor: "#FFFFFF",
  rayColor: "#FDE68A",
  origin: "top",
  rayCount: 16,
  rayWidth: 35,
  intensity: 45,
  softness: 6,
  shimmer: true,
  animate: true,
  speed: 90,
  height: 400,
  borderRadius: 24,
  // @pui-defaults-end
};

type LightRaysProps = Partial<LightRaysConfig> & ComponentPropsWithoutRef<"div">;

const ORIGIN = {
  top: { left: "50%", top: "-8%" },
  "top-left": { left: "0%", top: "0%" },
  center: { left: "50%", top: "50%" },
};

/**
 * Beams of light fanning out from a point (God rays). Two conic gradients
 * turn slowly in opposite directions, so the beams shimmer as they cross.
 */
export function LightRays({
  heading = lightRaysDefaults.heading,
  subheading = lightRaysDefaults.subheading,
  baseColor = lightRaysDefaults.baseColor,
  headingColor = lightRaysDefaults.headingColor,
  rayColor = lightRaysDefaults.rayColor,
  origin = lightRaysDefaults.origin,
  rayCount = lightRaysDefaults.rayCount,
  rayWidth = lightRaysDefaults.rayWidth,
  intensity = lightRaysDefaults.intensity,
  softness = lightRaysDefaults.softness,
  shimmer = lightRaysDefaults.shimmer,
  animate = lightRaysDefaults.animate,
  speed = lightRaysDefaults.speed,
  height = lightRaysDefaults.height,
  borderRadius = lightRaysDefaults.borderRadius,
  className = "",
  children,
  style,
  ...props
}: LightRaysProps) {
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const root = ref.current;
    if (!animate || !root) return;
    if (window.matchMedia?.("(prefers-reduced-motion: reduce)").matches) return;

    const layers = Array.from(root.querySelectorAll<HTMLElement>("[data-rays]"));
    const animations = layers.flatMap((layer, index) =>
      typeof layer.animate === "function"
        ? [
            layer.animate(
              [
                { transform: "translate(-50%, -50%) rotate(0deg)" },
                { transform: `translate(-50%, -50%) rotate(${index === 0 ? 360 : -360}deg)` },
              ],
              { duration: speed * 1000 * (index === 0 ? 1 : 1.6), iterations: Infinity, easing: "linear" },
            ),
          ]
        : [],
    );
    return () => animations.forEach((animation) => animation.cancel());
  }, [animate, speed, shimmer]);

  const point = ORIGIN[origin];
  const rays = (count: number, strength: number) => {
    const step = 360 / count;
    const beam = (step * rayWidth) / 100;
    return `repeating-conic-gradient(from 0deg, color-mix(in srgb, ${rayColor} ${strength}%, transparent) 0deg, transparent ${beam}deg ${step}deg)`;
  };
  const fade = "radial-gradient(circle, #000 0%, rgb(0 0 0 / 0.6) 30%, transparent 70%)";
  const layers = shimmer ? [rays(rayCount, intensity), rays(Math.round(rayCount * 0.7) + 1, intensity * 0.6)] : [rays(rayCount, intensity)];

  return (
    <div
      {...props}
      ref={ref}
      className={`relative isolate flex w-full items-center justify-center overflow-hidden ${className}`}
      style={{ minHeight: height, backgroundColor: baseColor, borderRadius, ...style }}
    >
      {layers.map((background, index) => (
        <div
          key={index}
          data-rays=""
          aria-hidden="true"
          className="pointer-events-none absolute -z-10 aspect-square w-[260%] max-w-none"
          style={{
            ...point,
            transform: "translate(-50%, -50%)",
            background,
            filter: `blur(${softness}px)`,
            maskImage: fade,
            WebkitMaskImage: fade,
            mixBlendMode: "screen",
          }}
        />
      ))}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -z-10 aspect-square w-[60%]"
        style={{
          ...point,
          transform: "translate(-50%, -50%)",
          background: `radial-gradient(circle, color-mix(in srgb, ${rayColor} ${intensity}%, transparent), transparent 60%)`,
        }}
      />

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
