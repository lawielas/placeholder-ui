"use client";

import { useEffect, useRef, type ComponentPropsWithoutRef } from "react";

export type RetroGridConfig = {
  heading: string;
  subheading: string;
  skyTop: string;
  skyBottom: string;
  gridColor: string;
  headingColor: string;
  sun: boolean;
  sunTop: string;
  sunBottom: string;
  angle: number;
  cellSize: number;
  speed: number;
  animate: boolean;
  height: number;
  borderRadius: number;
};

export const retroGridDefaults: RetroGridConfig = {
  // @pui-defaults-start
  heading: "Retro Grid",
  subheading: "Drive into the sunset.",
  skyTop: "#0B0221",
  skyBottom: "#4C1D95",
  gridColor: "#F0ABFC",
  headingColor: "#FFFFFF",
  sun: true,
  sunTop: "#FDE047",
  sunBottom: "#F43F5E",
  angle: 65,
  cellSize: 56,
  speed: 1200,
  animate: true,
  height: 400,
  borderRadius: 20,
  // @pui-defaults-end
};

type RetroGridProps = Partial<RetroGridConfig> & ComponentPropsWithoutRef<"div">;

/** A synthwave floor grid rolling toward a striped sun on the horizon. */
export function RetroGrid({
  heading = retroGridDefaults.heading,
  subheading = retroGridDefaults.subheading,
  skyTop = retroGridDefaults.skyTop,
  skyBottom = retroGridDefaults.skyBottom,
  gridColor = retroGridDefaults.gridColor,
  headingColor = retroGridDefaults.headingColor,
  sun = retroGridDefaults.sun,
  sunTop = retroGridDefaults.sunTop,
  sunBottom = retroGridDefaults.sunBottom,
  angle = retroGridDefaults.angle,
  cellSize = retroGridDefaults.cellSize,
  speed = retroGridDefaults.speed,
  animate = retroGridDefaults.animate,
  height = retroGridDefaults.height,
  borderRadius = retroGridDefaults.borderRadius,
  className = "",
  children,
  style,
  ...props
}: RetroGridProps) {
  const floorRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const floor = floorRef.current;
    if (!animate || !floor || typeof floor.animate !== "function") return;
    if (window.matchMedia?.("(prefers-reduced-motion: reduce)").matches) return;

    // Move exactly one cell so the loop is seamless.
    const animation = floor.animate(
      [{ backgroundPosition: "0 0" }, { backgroundPosition: `0 ${cellSize}px` }],
      { duration: speed, iterations: Infinity },
    );
    return () => animation.cancel();
  }, [animate, speed, cellSize]);

  const sunMask =
    "linear-gradient(to bottom, black 38%, transparent 38%), repeating-linear-gradient(to bottom, black 0px, black 8px, transparent 8px, transparent 13px)";

  return (
    <div
      {...props}
      className={`relative isolate flex w-full flex-col items-center overflow-hidden ${className}`}
      style={{
        minHeight: height,
        background: `linear-gradient(to bottom, ${skyTop} 0%, ${skyBottom} 55%, ${skyTop} 55%)`,
        borderRadius,
        ...style,
      }}
    >
      {sun && (
        <div
          aria-hidden="true"
          className="pointer-events-none absolute left-1/2 -z-20 aspect-square w-[22%] max-w-40 rounded-full"
          style={{
            // Sit on the horizon, partly sunk behind the floor.
            bottom: "calc(45% - 4rem)",
            transform: "translate(-50%, 0)",
            background: `linear-gradient(to bottom, ${sunTop}, ${sunBottom})`,
            maskImage: sunMask,
            WebkitMaskImage: sunMask,
            boxShadow: `0 0 80px color-mix(in srgb, ${sunBottom} 45%, transparent)`,
          }}
        />
      )}

      {/* Floor: a tilted plane with a moving line grid, fading into the horizon. */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 bottom-0 -z-10 h-[45%] overflow-hidden"
        // Solid floor, so the sun sets behind it.
        style={{ perspective: 300, backgroundColor: skyTop }}
      >
        <div
          ref={floorRef}
          className="absolute -left-1/2 top-0 h-[300%] w-[200%]"
          style={{
            transformOrigin: "top center",
            transform: `rotateX(${angle}deg)`,
            backgroundImage: `linear-gradient(to right, ${gridColor} 2px, transparent 2px), linear-gradient(to bottom, ${gridColor} 2px, transparent 2px)`,
            backgroundSize: `${cellSize}px ${cellSize}px`,
          }}
        />
        <div
          className="absolute inset-0"
          style={{ background: `linear-gradient(to bottom, ${skyTop} 0%, transparent 45%)` }}
        />
      </div>

      <div className="px-6 pt-6 text-center" style={{ color: headingColor }}>
        {children ?? (
          <>
            <p className="text-4xl font-semibold tracking-tight">{heading}</p>
            {subheading && <p className="mt-2 text-sm opacity-80">{subheading}</p>}
          </>
        )}
      </div>
    </div>
  );
}
