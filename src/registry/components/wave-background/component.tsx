"use client";

import { useEffect, useRef, type ComponentPropsWithoutRef } from "react";

export type WaveBackgroundConfig = {
  heading: string;
  subheading: string;
  layers: number;
  waveHeight: number;
  speed: number;
  animate: boolean;
  backgroundColor: string;
  waveColor: string;
  textColor: string;
  height: number;
  borderRadius: number;
};

export const waveBackgroundDefaults: WaveBackgroundConfig = {
  // @pui-defaults-start
  heading: "Ride the wave",
  subheading: "Layered waves that drift gently under your hero section.",
  layers: 3,
  waveHeight: 45,
  speed: 14,
  animate: true,
  backgroundColor: "#EEF2FF",
  waveColor: "#4F46E5",
  textColor: "#1E1B4B",
  height: 380,
  borderRadius: 24,
  // @pui-defaults-end
};

type WaveBackgroundProps = Partial<WaveBackgroundConfig> & ComponentPropsWithoutRef<"div">;

// Two identical wave periods side by side: sliding left by half loops seamlessly.
const WAVE = "M0 60 C150 20 450 20 600 60 S1050 100 1200 60 S1650 20 1800 60 S2250 100 2400 60 V120 H0 Z";

const LAYERS = [
  { opacity: 0.25, offset: 0, scale: 1.15, duration: 1.6, reverse: true },
  { opacity: 0.45, offset: 14, scale: 1, duration: 1.15, reverse: false },
  { opacity: 1, offset: 28, scale: 0.85, duration: 1, reverse: true },
  { opacity: 0.7, offset: 40, scale: 0.7, duration: 0.8, reverse: false },
];

/**
 * Layered waves drift across the bottom of a section. The waves are
 * decorative (aria-hidden) and animate with the Web Animations API; they
 * stay still with reduced motion or when Animate is off.
 */
export function WaveBackground({
  heading = waveBackgroundDefaults.heading,
  subheading = waveBackgroundDefaults.subheading,
  layers = waveBackgroundDefaults.layers,
  waveHeight = waveBackgroundDefaults.waveHeight,
  speed = waveBackgroundDefaults.speed,
  animate = waveBackgroundDefaults.animate,
  backgroundColor = waveBackgroundDefaults.backgroundColor,
  waveColor = waveBackgroundDefaults.waveColor,
  textColor = waveBackgroundDefaults.textColor,
  height = waveBackgroundDefaults.height,
  borderRadius = waveBackgroundDefaults.borderRadius,
  className = "",
  style,
  children,
  ...props
}: WaveBackgroundProps) {
  const rootRef = useRef<HTMLDivElement>(null);
  const shown = LAYERS.slice(0, Math.min(Math.max(layers, 1), LAYERS.length));

  useEffect(() => {
    const root = rootRef.current;
    if (!animate || !root) return;
    if (window.matchMedia?.("(prefers-reduced-motion: reduce)").matches) return;
    const animations = [...root.querySelectorAll<SVGSVGElement>("[data-wave]")].flatMap((wave, index) => {
      if (typeof wave.animate !== "function") return [];
      const layer = LAYERS[index];
      const frames = [{ transform: "translateX(0)" }, { transform: "translateX(-50%)" }];
      return [wave.animate(layer.reverse ? [...frames].reverse() : frames, { duration: speed * 1000 * layer.duration, iterations: Infinity, easing: "linear" })];
    });
    return () => animations.forEach((animation) => animation.cancel());
  }, [animate, speed, layers]);

  return (
    <div
      {...props}
      ref={rootRef}
      className={`relative isolate flex w-full items-center justify-center overflow-hidden ${className}`}
      style={{ minHeight: height, backgroundColor, borderRadius, ...style }}
    >
      <div aria-hidden="true" className="pointer-events-none absolute inset-x-0 bottom-0 -z-10" style={{ height: `${waveHeight}%` }}>
        {shown.map((layer, index) => (
          <svg
            key={index}
            data-wave=""
            viewBox="0 0 2400 120"
            preserveAspectRatio="none"
            className="absolute bottom-0 left-0 h-full w-[200%]"
            style={{ height: `${100 - layer.offset}%`, opacity: layer.opacity, transformOrigin: "bottom", scale: `1 ${layer.scale}` }}
          >
            <path d={WAVE} fill={waveColor} />
          </svg>
        ))}
      </div>

      <div className="px-6 pb-[12%] text-center" style={{ color: textColor }}>
        {children ?? (
          <>
            <p className="text-4xl font-semibold tracking-tight">{heading}</p>
            {subheading && <p className="mx-auto mt-2 max-w-md text-base opacity-90">{subheading}</p>}
          </>
        )}
      </div>
    </div>
  );
}
