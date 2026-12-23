"use client";

import { useEffect, useId, useRef, type ComponentPropsWithoutRef } from "react";

export type LiquidBlobsConfig = {
  heading: string;
  subheading: string;
  baseColor: string;
  headingColor: string;
  colorA: string;
  colorB: string;
  blobCount: number;
  gooeyness: number;
  pools: boolean;
  animate: boolean;
  speed: number;
  height: number;
  borderRadius: number;
};

export const liquidBlobsDefaults: LiquidBlobsConfig = {
  // @pui-defaults-start
  heading: "Liquid Blobs",
  subheading: "Blobs of color that melt into each other, like a lava lamp.",
  baseColor: "#1E0B2E",
  headingColor: "#FFFFFF",
  colorA: "#FB7185",
  colorB: "#8B5CF6",
  blobCount: 6,
  gooeyness: 12,
  pools: true,
  animate: true,
  speed: 14,
  height: 400,
  borderRadius: 24,
  // @pui-defaults-end
};

type LiquidBlobsProps = Partial<LiquidBlobsConfig> & ComponentPropsWithoutRef<"div">;

const WIDTH = 600;
const HEIGHT = 300;

function seeded(seed: number) {
  return () => {
    seed = (seed + 0x6d2b79f5) | 0;
    let t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function makeBlobs(count: number) {
  const random = seeded(7);
  return Array.from({ length: count }, (_, index) => ({
    x: WIDTH * 0.1 + ((index + 0.5) / count) * WIDTH * 0.8 + (random() - 0.5) * 40,
    y: HEIGHT * (0.3 + random() * 0.4),
    r: 16 + random() * 22,
    rise: (random() > 0.5 ? -1 : 1) * (70 + random() * 60),
    sway: (random() - 0.5) * 60,
    pace: 0.7 + random() * 0.8,
  }));
}

/**
 * Blobs that merge and split like a lava lamp. An SVG "goo" filter blurs
 * the shapes, then sharpens the alpha so touching blobs melt together.
 */
export function LiquidBlobs({
  heading = liquidBlobsDefaults.heading,
  subheading = liquidBlobsDefaults.subheading,
  baseColor = liquidBlobsDefaults.baseColor,
  headingColor = liquidBlobsDefaults.headingColor,
  colorA = liquidBlobsDefaults.colorA,
  colorB = liquidBlobsDefaults.colorB,
  blobCount = liquidBlobsDefaults.blobCount,
  gooeyness = liquidBlobsDefaults.gooeyness,
  pools = liquidBlobsDefaults.pools,
  animate = liquidBlobsDefaults.animate,
  speed = liquidBlobsDefaults.speed,
  height = liquidBlobsDefaults.height,
  borderRadius = liquidBlobsDefaults.borderRadius,
  className = "",
  children,
  style,
  ...props
}: LiquidBlobsProps) {
  const ref = useRef<SVGSVGElement>(null);
  const id = useId().replace(/[^a-zA-Z0-9_-]/g, "");
  const blobs = makeBlobs(blobCount);

  useEffect(() => {
    const svg = ref.current;
    if (!animate || !svg) return;
    if (window.matchMedia?.("(prefers-reduced-motion: reduce)").matches) return;

    const moving = makeBlobs(blobCount);
    const shapes = Array.from(svg.querySelectorAll<SVGGElement>("[data-blob]"));
    const animations = shapes.flatMap((shape, index) => {
      const blob = moving[index];
      if (!blob || typeof shape.animate !== "function") return [];
      return [
        shape.animate(
          [
            { transform: "translate(0px, 0px) scale(1)" },
            { transform: `translate(${blob.sway}px, ${blob.rise}px) scale(1.15)` },
            { transform: `translate(${-blob.sway / 2}px, ${blob.rise / 3}px) scale(0.9)` },
          ],
          { duration: speed * 1000 * blob.pace, iterations: Infinity, direction: "alternate", easing: "ease-in-out" },
        ),
      ];
    });
    return () => animations.forEach((animation) => animation.cancel());
  }, [animate, speed, blobCount]);

  return (
    <div
      {...props}
      className={`relative isolate flex w-full items-center justify-center overflow-hidden ${className}`}
      style={{ minHeight: height, backgroundColor: baseColor, borderRadius, ...style }}
    >
      <svg
        ref={ref}
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 -z-10 size-full"
        viewBox={`0 0 ${WIDTH} ${HEIGHT}`}
        preserveAspectRatio="xMidYMid slice"
      >
        <defs>
          <linearGradient id={`${id}-fill`} x1="0" y1="0" x2={WIDTH} y2={HEIGHT} gradientUnits="userSpaceOnUse">
            <stop offset="0" stopColor={colorA} />
            <stop offset="1" stopColor={colorB} />
          </linearGradient>
          <filter id={`${id}-goo`} x="-20%" y="-20%" width="140%" height="140%">
            <feGaussianBlur in="SourceGraphic" stdDeviation={gooeyness} />
            <feColorMatrix values="1 0 0 0 0  0 1 0 0 0  0 0 1 0 0  0 0 0 40 -18" />
          </filter>
        </defs>
        <g filter={`url(#${id}-goo)`} fill={`url(#${id}-fill)`}>
          {pools && (
            <>
              <ellipse cx={WIDTH / 2} cy={HEIGHT + 4} rx={WIDTH * 0.6} ry={46} />
              <ellipse cx={WIDTH / 2} cy={-4} rx={WIDTH * 0.45} ry={34} />
            </>
          )}
          {blobs.map((blob, index) => (
            <g key={index} data-blob="" style={{ transformBox: "fill-box", transformOrigin: "center" }}>
              <circle cx={blob.x} cy={blob.y} r={blob.r} />
            </g>
          ))}
        </g>
      </svg>

      <div className="px-6 text-center" style={{ color: headingColor }}>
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
