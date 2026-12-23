"use client";

import { useEffect, useRef, type ComponentPropsWithoutRef } from "react";

export type GlassTilesConfig = {
  heading: string;
  subheading: string;
  baseColor: string;
  headingColor: string;
  colorA: string;
  colorB: string;
  colorC: string;
  tileSize: number;
  gap: number;
  frost: number;
  tint: string;
  tintStrength: number;
  edges: boolean;
  animate: boolean;
  speed: number;
  height: number;
  borderRadius: number;
};

export const glassTilesDefaults: GlassTilesConfig = {
  // @pui-defaults-start
  heading: "Glass Tiles",
  subheading: "Color moves behind a wall of frosted glass tiles.",
  baseColor: "#09090B",
  headingColor: "#FFFFFF",
  colorA: "#22D3EE",
  colorB: "#F43F5E",
  colorC: "#FACC15",
  tileSize: 72,
  gap: 4,
  frost: 24,
  tint: "#FFFFFF",
  tintStrength: 6,
  edges: true,
  animate: true,
  speed: 10,
  height: 400,
  borderRadius: 24,
  // @pui-defaults-end
};

type GlassTilesProps = Partial<GlassTilesConfig> & ComponentPropsWithoutRef<"div">;

const BLOBS = [
  { box: "left-[5%] top-[10%] w-[30%]", frames: ["translate(0%, 0%)", "translate(120%, 40%)", "translate(60%, 90%)"] },
  { box: "right-[5%] top-[30%] w-[26%]", frames: ["translate(0%, 0%)", "translate(-140%, -30%)", "translate(-60%, 60%)"] },
  { box: "left-[40%] bottom-[0%] w-[22%]", frames: ["translate(0%, 0%)", "translate(-80%, -120%)", "translate(90%, -60%)"] },
];

/**
 * Bright shapes move behind a grid of frosted glass tiles. Sharp color shows
 * through the gaps, blurred color through the tiles.
 */
export function GlassTiles({
  heading = glassTilesDefaults.heading,
  subheading = glassTilesDefaults.subheading,
  baseColor = glassTilesDefaults.baseColor,
  headingColor = glassTilesDefaults.headingColor,
  colorA = glassTilesDefaults.colorA,
  colorB = glassTilesDefaults.colorB,
  colorC = glassTilesDefaults.colorC,
  tileSize = glassTilesDefaults.tileSize,
  gap = glassTilesDefaults.gap,
  frost = glassTilesDefaults.frost,
  tint = glassTilesDefaults.tint,
  tintStrength = glassTilesDefaults.tintStrength,
  edges = glassTilesDefaults.edges,
  animate = glassTilesDefaults.animate,
  speed = glassTilesDefaults.speed,
  height = glassTilesDefaults.height,
  borderRadius = glassTilesDefaults.borderRadius,
  className = "",
  children,
  style,
  ...props
}: GlassTilesProps) {
  const ref = useRef<HTMLDivElement>(null);
  const colors = [colorA, colorB, colorC];

  useEffect(() => {
    const root = ref.current;
    if (!animate || !root) return;
    if (window.matchMedia?.("(prefers-reduced-motion: reduce)").matches) return;

    const blobs = Array.from(root.querySelectorAll<HTMLElement>("[data-tile-light]"));
    const animations = blobs.flatMap((blob) => {
      const index = Number(blob.dataset.tileLight);
      return typeof blob.animate === "function"
        ? [
            blob.animate(
              BLOBS[index].frames.map((transform) => ({ transform })),
              { duration: speed * 1000 * (1 + index * 0.35), iterations: Infinity, direction: "alternate", easing: "ease-in-out" },
            ),
          ]
        : [];
    });
    return () => animations.forEach((animation) => animation.cancel());
  }, [animate, speed]);

  // Each tile is the cell minus the gap; the mask cuts the gaps out of the glass.
  const solid = `calc(100% - ${gap}px)`;
  const mask = `linear-gradient(to right, #000 ${solid}, transparent 0), linear-gradient(to bottom, #000 ${solid}, transparent 0)`;
  const edgeLines = `linear-gradient(to right, color-mix(in srgb, ${tint} 30%, transparent) 1px, transparent 1px), linear-gradient(to bottom, color-mix(in srgb, ${tint} 30%, transparent) 1px, transparent 1px)`;

  // The lights are drawn twice: sharp (seen through the gaps) and blurred
  // (seen through the glass). Both copies move together.
  const lights = BLOBS.map((blob, index) => (
    <span
      key={index}
      data-tile-light={index}
      className={`absolute aspect-square rounded-full ${blob.box}`}
      style={{ backgroundColor: colors[index] }}
    />
  ));

  return (
    <div
      {...props}
      ref={ref}
      className={`relative isolate flex w-full items-center justify-center overflow-hidden ${className}`}
      style={{ minHeight: height, backgroundColor: baseColor, borderRadius, ...style }}
    >
      <div aria-hidden="true" className="pointer-events-none absolute inset-0 -z-10">
        {lights}
      </div>

      <div
        data-glass=""
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 -z-10"
        style={{
          maskImage: mask,
          WebkitMaskImage: mask,
          maskSize: `${tileSize}px ${tileSize}px`,
          WebkitMaskSize: `${tileSize}px ${tileSize}px`,
          maskComposite: "intersect",
          WebkitMaskComposite: "source-in",
        }}
      >
        <div className="absolute inset-0" style={{ backgroundColor: baseColor }} />
        <div className="absolute -inset-10" style={{ filter: `blur(${frost}px)` }}>
          <div className="absolute inset-10">{lights}</div>
        </div>
        <div
          className="absolute inset-0"
          style={{
            backgroundColor: `color-mix(in srgb, ${tint} ${tintStrength}%, transparent)`,
            backgroundImage: edges ? edgeLines : undefined,
            backgroundSize: `${tileSize}px ${tileSize}px`,
          }}
        />
      </div>

      <div className="px-6 text-center" style={{ color: headingColor, textShadow: "0 1px 12px rgb(0 0 0 / 0.35)" }}>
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
