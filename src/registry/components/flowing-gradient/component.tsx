"use client";

import { useEffect, useRef, type ComponentPropsWithoutRef } from "react";

export type FlowingGradientConfig = {
  heading: string;
  subheading: string;
  colorA: string;
  colorB: string;
  colorC: string;
  colorD: string;
  headingColor: string;
  angle: number;
  sheen: boolean;
  animate: boolean;
  speed: number;
  height: number;
  borderRadius: number;
};

export const flowingGradientDefaults: FlowingGradientConfig = {
  // @pui-defaults-start
  heading: "Flowing Gradient",
  subheading: "Four colors that slide into each other, with a glossy sheen.",
  colorA: "#4F46E5",
  colorB: "#7C3AED",
  colorC: "#DB2777",
  colorD: "#0369A1",
  headingColor: "#FFFFFF",
  angle: 120,
  sheen: true,
  animate: true,
  speed: 12,
  height: 360,
  borderRadius: 24,
  // @pui-defaults-end
};

type FlowingGradientProps = Partial<FlowingGradientConfig> & ComponentPropsWithoutRef<"div">;

/**
 * An oversized gradient that slides back and forth, so the colors seem to
 * flow. An optional band of light sweeps across now and then.
 */
export function FlowingGradient({
  heading = flowingGradientDefaults.heading,
  subheading = flowingGradientDefaults.subheading,
  colorA = flowingGradientDefaults.colorA,
  colorB = flowingGradientDefaults.colorB,
  colorC = flowingGradientDefaults.colorC,
  colorD = flowingGradientDefaults.colorD,
  headingColor = flowingGradientDefaults.headingColor,
  angle = flowingGradientDefaults.angle,
  sheen = flowingGradientDefaults.sheen,
  animate = flowingGradientDefaults.animate,
  speed = flowingGradientDefaults.speed,
  height = flowingGradientDefaults.height,
  borderRadius = flowingGradientDefaults.borderRadius,
  className = "",
  children,
  style,
  ...props
}: FlowingGradientProps) {
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const root = ref.current;
    if (!animate || !root || typeof root.animate !== "function") return;
    if (window.matchMedia?.("(prefers-reduced-motion: reduce)").matches) return;

    const animations = [
      root.animate(
        [{ backgroundPosition: "0% 50%" }, { backgroundPosition: "100% 50%" }],
        { duration: speed * 1000, iterations: Infinity, direction: "alternate", easing: "ease-in-out" },
      ),
    ];
    const band = root.querySelector<HTMLElement>("[data-sheen]");
    if (band && typeof band.animate === "function") {
      animations.push(
        band.animate(
          [
            { transform: "translateX(-120%) skewX(-20deg)" },
            { transform: "translateX(-120%) skewX(-20deg)", offset: 0.6 },
            { transform: "translateX(320%) skewX(-20deg)" },
          ],
          { duration: speed * 600, iterations: Infinity, easing: "ease-in-out" },
        ),
      );
    }
    return () => animations.forEach((animation) => animation.cancel());
  }, [animate, speed, sheen]);

  return (
    <div
      {...props}
      ref={ref}
      className={`relative isolate flex w-full items-center justify-center overflow-hidden ${className}`}
      style={{
        minHeight: height,
        backgroundImage: `linear-gradient(${angle}deg, ${colorA}, ${colorB}, ${colorC}, ${colorD}, ${colorA})`,
        backgroundSize: "300% 300%",
        backgroundPosition: "0% 50%",
        borderRadius,
        ...style,
      }}
    >
      {sheen && (
        <span
          data-sheen=""
          aria-hidden="true"
          className="pointer-events-none absolute inset-y-0 left-0 -z-10 w-1/3"
          style={{
            transform: "translateX(-120%) skewX(-20deg)",
            background: "linear-gradient(90deg, transparent, rgb(255 255 255 / 0.18), transparent)",
          }}
        />
      )}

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
