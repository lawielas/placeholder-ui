"use client";

import { useEffect, useRef, type ComponentPropsWithoutRef } from "react";

export type AuroraBackgroundConfig = {
  heading: string;
  subheading: string;
  baseColor: string;
  headingColor: string;
  colorA: string;
  colorB: string;
  colorC: string;
  intensity: number;
  blur: number;
  speed: number;
  animate: boolean;
  height: number;
  borderRadius: number;
};

export const auroraBackgroundDefaults: AuroraBackgroundConfig = {
  // @pui-defaults-start
  heading: "Aurora",
  subheading: "Slow, glowing light for hero sections.",
  baseColor: "#030712",
  headingColor: "#FFFFFF",
  colorA: "#22D3EE",
  colorB: "#A855F7",
  colorC: "#34D399",
  intensity: 60,
  blur: 90,
  speed: 14,
  animate: true,
  height: 360,
  borderRadius: 20,
  // @pui-defaults-end
};

type AuroraBackgroundProps = Partial<AuroraBackgroundConfig> &
  ComponentPropsWithoutRef<"div">;

const BLOBS = [
  { position: "left-[-10%] top-[-30%]", frames: ["translate(0%, 0%) scale(1)", "translate(25%, 20%) scale(1.2)", "translate(10%, 40%) scale(0.9)"] },
  { position: "right-[-15%] top-[-20%]", frames: ["translate(0%, 0%) scale(1.1)", "translate(-20%, 30%) scale(0.9)", "translate(-35%, 10%) scale(1.2)"] },
  { position: "left-[20%] bottom-[-40%]", frames: ["translate(0%, 0%) scale(0.9)", "translate(20%, -25%) scale(1.2)", "translate(-15%, -10%) scale(1)"] },
];

/** Soft, moving bands of light. Pass children to place your own content on top. */
export function AuroraBackground({
  heading = auroraBackgroundDefaults.heading,
  subheading = auroraBackgroundDefaults.subheading,
  baseColor = auroraBackgroundDefaults.baseColor,
  headingColor = auroraBackgroundDefaults.headingColor,
  colorA = auroraBackgroundDefaults.colorA,
  colorB = auroraBackgroundDefaults.colorB,
  colorC = auroraBackgroundDefaults.colorC,
  intensity = auroraBackgroundDefaults.intensity,
  blur = auroraBackgroundDefaults.blur,
  speed = auroraBackgroundDefaults.speed,
  animate = auroraBackgroundDefaults.animate,
  height = auroraBackgroundDefaults.height,
  borderRadius = auroraBackgroundDefaults.borderRadius,
  className = "",
  children,
  style,
  ...props
}: AuroraBackgroundProps) {
  const ref = useRef<HTMLDivElement>(null);
  const colors = [colorA, colorB, colorC];

  useEffect(() => {
    const root = ref.current;
    if (!animate || !root) return;
    if (window.matchMedia?.("(prefers-reduced-motion: reduce)").matches) return;

    const blobs = Array.from(root.querySelectorAll<HTMLElement>("[data-aurora]"));
    const animations = blobs.flatMap((blob, index) =>
      typeof blob.animate === "function"
        ? [
            blob.animate(
              BLOBS[index].frames.map((transform) => ({ transform })),
              { duration: speed * 1000 * (1 + index * 0.25), iterations: Infinity, direction: "alternate", easing: "ease-in-out" },
            ),
          ]
        : [],
    );
    return () => animations.forEach((animation) => animation.cancel());
  }, [animate, speed]);

  return (
    <div
      {...props}
      ref={ref}
      className={`relative isolate flex w-full items-center justify-center overflow-hidden ${className}`}
      style={{ minHeight: height, backgroundColor: baseColor, borderRadius, ...style }}
    >
      {BLOBS.map((blob, index) => (
        <span
          key={index}
          data-aurora=""
          aria-hidden="true"
          className={`pointer-events-none absolute -z-10 aspect-square w-[70%] rounded-full ${blob.position}`}
          style={{
            background: `radial-gradient(circle, ${colors[index]} 0%, transparent 65%)`,
            opacity: intensity / 100,
            filter: `blur(${blur}px)`,
          }}
        />
      ))}

      <div className="px-6 text-center" style={{ color: headingColor }}>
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
