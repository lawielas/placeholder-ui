"use client";

import { useEffect, useRef, type ComponentPropsWithoutRef } from "react";

export type BokehLightsConfig = {
  heading: string;
  subheading: string;
  baseColor: string;
  headingColor: string;
  colorA: string;
  colorB: string;
  colorC: string;
  count: number;
  maxSize: number;
  softness: number;
  animate: boolean;
  speed: number;
  height: number;
  borderRadius: number;
};

export const bokehLightsDefaults: BokehLightsConfig = {
  // @pui-defaults-start
  heading: "Bokeh Lights",
  subheading: "Out-of-focus lights that float and glow, like city lights at night.",
  baseColor: "#0C0A1A",
  headingColor: "#FFFFFF",
  colorA: "#F9A8D4",
  colorB: "#FCD34D",
  colorC: "#93C5FD",
  count: 28,
  maxSize: 120,
  softness: 4,
  animate: true,
  speed: 16,
  height: 400,
  borderRadius: 24,
  // @pui-defaults-end
};

type BokehLightsProps = Partial<BokehLightsConfig> & ComponentPropsWithoutRef<"div">;

function seeded(seed: number) {
  return () => {
    seed = (seed + 0x6d2b79f5) | 0;
    let t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function makeLights(count: number, maxSize: number) {
  const random = seeded(23);
  return Array.from({ length: count }, (_, index) => ({
    left: random() * 100,
    top: random() * 100,
    size: maxSize * (0.25 + random() * 0.75),
    color: index % 3,
    opacity: 0.25 + random() * 0.45,
    rise: 20 + random() * 50,
    sway: (random() - 0.5) * 40,
    pace: 0.6 + random() * 0.9,
  }));
}

/**
 * Soft, out-of-focus circles of light that float upward and pulse. Each
 * light is a radial gradient, so it costs no images and no canvas.
 */
export function BokehLights({
  heading = bokehLightsDefaults.heading,
  subheading = bokehLightsDefaults.subheading,
  baseColor = bokehLightsDefaults.baseColor,
  headingColor = bokehLightsDefaults.headingColor,
  colorA = bokehLightsDefaults.colorA,
  colorB = bokehLightsDefaults.colorB,
  colorC = bokehLightsDefaults.colorC,
  count = bokehLightsDefaults.count,
  maxSize = bokehLightsDefaults.maxSize,
  softness = bokehLightsDefaults.softness,
  animate = bokehLightsDefaults.animate,
  speed = bokehLightsDefaults.speed,
  height = bokehLightsDefaults.height,
  borderRadius = bokehLightsDefaults.borderRadius,
  className = "",
  children,
  style,
  ...props
}: BokehLightsProps) {
  const ref = useRef<HTMLDivElement>(null);
  const colors = [colorA, colorB, colorC];
  const lights = makeLights(count, maxSize);

  useEffect(() => {
    const root = ref.current;
    if (!animate || !root) return;
    if (window.matchMedia?.("(prefers-reduced-motion: reduce)").matches) return;

    const moving = makeLights(count, maxSize);
    const spots = Array.from(root.querySelectorAll<HTMLElement>("[data-bokeh]"));
    const animations = spots.flatMap((spot, index) => {
      const light = moving[index];
      if (!light || typeof spot.animate !== "function") return [];
      return [
        spot.animate(
          [
            { transform: "translate(-50%, -50%)", opacity: light.opacity },
            { transform: `translate(calc(-50% + ${light.sway}px), calc(-50% - ${light.rise}px))`, opacity: light.opacity * 0.4 },
            { transform: `translate(calc(-50% - ${light.sway / 2}px), calc(-50% - ${light.rise * 1.6}px))`, opacity: light.opacity },
          ],
          { duration: speed * 1000 * light.pace, iterations: Infinity, direction: "alternate", easing: "ease-in-out" },
        ),
      ];
    });
    return () => animations.forEach((animation) => animation.cancel());
  }, [animate, speed, count, maxSize]);

  return (
    <div
      {...props}
      ref={ref}
      className={`relative isolate flex w-full items-center justify-center overflow-hidden ${className}`}
      style={{ minHeight: height, backgroundColor: baseColor, borderRadius, ...style }}
    >
      {lights.map((light, index) => {
        const color = colors[light.color];
        return (
          <span
            key={index}
            data-bokeh=""
            aria-hidden="true"
            className="pointer-events-none absolute -z-10 rounded-full"
            style={{
              left: `${light.left}%`,
              top: `${light.top}%`,
              width: light.size,
              height: light.size,
              transform: "translate(-50%, -50%)",
              opacity: light.opacity,
              background: `radial-gradient(circle, color-mix(in srgb, ${color} 85%, white) 0%, ${color} 45%, color-mix(in srgb, ${color} 60%, transparent) 62%, transparent 70%)`,
              filter: softness > 0 ? `blur(${softness}px)` : undefined,
              mixBlendMode: "screen",
            }}
          />
        );
      })}

      <div className="px-6 text-center" style={{ color: headingColor, textShadow: "0 1px 16px rgb(0 0 0 / 0.4)" }}>
        {children ?? (
          <>
            <p className="text-4xl font-semibold tracking-tight">{heading}</p>
            {subheading && <p className="mt-2 text-sm opacity-90">{subheading}</p>}
          </>
        )}
      </div>
    </div>
  );
}
