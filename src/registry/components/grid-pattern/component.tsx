"use client";

import { useEffect, useRef, type ComponentPropsWithoutRef } from "react";

export type GridPatternConfig = {
  heading: string;
  subheading: string;
  backgroundColor: string;
  lineColor: string;
  headingColor: string;
  cellSize: number;
  lineWidth: number;
  fade: boolean;
  highlightCells: boolean;
  highlightColor: string;
  highlightCount: number;
  height: number;
  borderRadius: number;
};

export const gridPatternDefaults: GridPatternConfig = {
  // @pui-defaults-start
  heading: "Grid Pattern",
  subheading: "Clean lines, a soft fade and a few cells that breathe.",
  backgroundColor: "#FFFFFF",
  lineColor: "#E7E5E4",
  headingColor: "#0C0A09",
  cellSize: 40,
  lineWidth: 1,
  fade: true,
  highlightCells: true,
  highlightColor: "#8B5CF6",
  highlightCount: 14,
  height: 360,
  borderRadius: 20,
  // @pui-defaults-end
};

type GridPatternProps = Partial<GridPatternConfig> & ComponentPropsWithoutRef<"div">;

/** Small seeded random generator: the same cells on the server and client. */
function seeded(seed: number) {
  return () => {
    seed = (seed + 0x6d2b79f5) | 0;
    let t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

export function GridPattern({
  heading = gridPatternDefaults.heading,
  subheading = gridPatternDefaults.subheading,
  backgroundColor = gridPatternDefaults.backgroundColor,
  lineColor = gridPatternDefaults.lineColor,
  headingColor = gridPatternDefaults.headingColor,
  cellSize = gridPatternDefaults.cellSize,
  lineWidth = gridPatternDefaults.lineWidth,
  fade = gridPatternDefaults.fade,
  highlightCells = gridPatternDefaults.highlightCells,
  highlightColor = gridPatternDefaults.highlightColor,
  highlightCount = gridPatternDefaults.highlightCount,
  height = gridPatternDefaults.height,
  borderRadius = gridPatternDefaults.borderRadius,
  className = "",
  children,
  style,
  ...props
}: GridPatternProps) {
  const layerRef = useRef<HTMLDivElement>(null);

  // Cells are placed on a 20 × 9 grid; ones outside the box are clipped.
  const random = seeded(7);
  const cells = highlightCells
    ? Array.from({ length: highlightCount }, () => ({
        column: Math.floor(random() * 20),
        row: Math.floor(random() * 9),
        delay: Math.round(random() * 4000),
      }))
    : [];

  useEffect(() => {
    const layer = layerRef.current;
    if (!layer || !highlightCells) return;
    if (window.matchMedia?.("(prefers-reduced-motion: reduce)").matches) return;

    const animations = Array.from(layer.querySelectorAll<HTMLElement>("[data-cell]")).flatMap((cell) =>
      typeof cell.animate === "function"
        ? [
            cell.animate([{ opacity: 0.08 }, { opacity: 0.55 }, { opacity: 0.08 }], {
              duration: 4000,
              delay: Number(cell.dataset.delay),
              iterations: Infinity,
              easing: "ease-in-out",
            }),
          ]
        : [],
    );
    return () => animations.forEach((animation) => animation.cancel());
  }, [highlightCells, highlightCount, cellSize]);

  const mask = fade ? "radial-gradient(ellipse at center, black 30%, transparent 75%)" : undefined;

  return (
    <div
      {...props}
      className={`relative isolate flex w-full items-center justify-center overflow-hidden ${className}`}
      style={{ minHeight: height, backgroundColor, borderRadius, ...style }}
    >
      <div
        ref={layerRef}
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 -z-10"
        style={{
          backgroundImage: `linear-gradient(to right, ${lineColor} ${lineWidth}px, transparent ${lineWidth}px), linear-gradient(to bottom, ${lineColor} ${lineWidth}px, transparent ${lineWidth}px)`,
          backgroundSize: `${cellSize}px ${cellSize}px`,
          maskImage: mask,
          WebkitMaskImage: mask,
        }}
      >
        {cells.map((cell, index) => (
          <span
            key={index}
            data-cell=""
            data-delay={cell.delay}
            className="absolute"
            style={{
              left: cell.column * cellSize + lineWidth,
              top: cell.row * cellSize + lineWidth,
              width: cellSize - lineWidth,
              height: cellSize - lineWidth,
              backgroundColor: highlightColor,
              opacity: 0.2,
            }}
          />
        ))}
      </div>

      <div className="px-6 text-center" style={{ color: headingColor }}>
        {children ?? (
          <>
            <p className="text-4xl font-semibold tracking-tight">{heading}</p>
            {subheading && <p className="mt-2 text-sm opacity-75">{subheading}</p>}
          </>
        )}
      </div>
    </div>
  );
}
