"use client";

import { useEffect, useRef, type ComponentPropsWithoutRef } from "react";

export type PatternBackgroundConfig = {
  heading: string;
  subheading: string;
  pattern: "stripes" | "checks" | "zigzag" | "waves" | "plus" | "triangles" | "rings";
  baseColor: string;
  patternColor: string;
  headingColor: string;
  size: number;
  thickness: number;
  opacity: number;
  fade: boolean;
  animate: boolean;
  speed: number;
  height: number;
  borderRadius: number;
};

export const patternBackgroundDefaults: PatternBackgroundConfig = {
  // @pui-defaults-start
  heading: "Pattern Background",
  subheading: "Crisp repeating patterns made from a tiny SVG tile.",
  pattern: "zigzag",
  baseColor: "#FFF7ED",
  patternColor: "#FB923C",
  headingColor: "#431407",
  size: 32,
  thickness: 2,
  opacity: 60,
  fade: true,
  animate: false,
  speed: 4,
  height: 360,
  borderRadius: 24,
  // @pui-defaults-end
};

type PatternBackgroundProps = Partial<PatternBackgroundConfig> & ComponentPropsWithoutRef<"div">;

/** One tile of the pattern as an SVG. The tile repeats seamlessly. */
function tile(pattern: PatternBackgroundConfig["pattern"], s: number, w: number, color: string) {
  const h = s / 2;
  const line = `fill='none' stroke='${color}' stroke-width='${w}' stroke-linecap='round'`;
  const shapes = {
    stripes: `<path d='M-${h} ${h}L${h} -${h}M0 ${s}L${s} 0M${h} ${s + h}L${s + h} ${h}' ${line} stroke-linecap='square'/>`,
    checks: `<rect width='${h}' height='${h}' fill='${color}'/><rect x='${h}' y='${h}' width='${h}' height='${h}' fill='${color}'/>`,
    zigzag: `<path d='M0 ${s * 0.65}L${h} ${s * 0.35}L${s} ${s * 0.65}' ${line} stroke-linejoin='round'/>`,
    waves: `<path d='M0 ${h}Q${s / 4} ${h - s / 4} ${h} ${h}T${s} ${h}' ${line}/>`,
    plus: `<path d='M${h} ${h - s / 6}V${h + s / 6}M${h - s / 6} ${h}H${h + s / 6}' ${line}/>`,
    triangles: `<path d='M${h} ${s * 0.3}L${s * 0.72} ${s * 0.68}H${s * 0.28}Z' fill='${color}'/>`,
    rings: `<circle cx='${h}' cy='${h}' r='${s / 4}' ${line}/>`,
  };
  const svg = `<svg xmlns='http://www.w3.org/2000/svg' width='${s}' height='${s}' viewBox='0 0 ${s} ${s}'>${shapes[pattern]}</svg>`;
  return `url("data:image/svg+xml,${encodeURIComponent(svg)}")`;
}

/**
 * Repeating patterns (stripes, checks, zigzags and more) drawn from one small
 * SVG tile. Can fade toward the edges and drift slowly.
 */
export function PatternBackground({
  heading = patternBackgroundDefaults.heading,
  subheading = patternBackgroundDefaults.subheading,
  pattern = patternBackgroundDefaults.pattern,
  baseColor = patternBackgroundDefaults.baseColor,
  patternColor = patternBackgroundDefaults.patternColor,
  headingColor = patternBackgroundDefaults.headingColor,
  size = patternBackgroundDefaults.size,
  thickness = patternBackgroundDefaults.thickness,
  opacity = patternBackgroundDefaults.opacity,
  fade = patternBackgroundDefaults.fade,
  animate = patternBackgroundDefaults.animate,
  speed = patternBackgroundDefaults.speed,
  height = patternBackgroundDefaults.height,
  borderRadius = patternBackgroundDefaults.borderRadius,
  className = "",
  children,
  style,
  ...props
}: PatternBackgroundProps) {
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const layer = ref.current;
    if (!animate || !layer || typeof layer.animate !== "function") return;
    if (window.matchMedia?.("(prefers-reduced-motion: reduce)").matches) return;

    // Moving exactly one tile per cycle makes the loop seamless.
    const animation = layer.animate(
      [{ backgroundPosition: "0px 0px" }, { backgroundPosition: `${size}px ${size}px` }],
      { duration: speed * 1000, iterations: Infinity, easing: "linear" },
    );
    return () => animation.cancel();
  }, [animate, speed, size]);

  const mask = "radial-gradient(ellipse at center, #000 30%, transparent 80%)";

  return (
    <div
      {...props}
      className={`relative isolate flex w-full items-center justify-center overflow-hidden ${className}`}
      style={{ minHeight: height, backgroundColor: baseColor, borderRadius, ...style }}
    >
      <div
        ref={ref}
        data-pattern={pattern}
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 -z-10"
        style={{
          backgroundImage: tile(pattern, size, thickness, patternColor),
          backgroundSize: `${size}px ${size}px`,
          opacity: opacity / 100,
          maskImage: fade ? mask : undefined,
          WebkitMaskImage: fade ? mask : undefined,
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
