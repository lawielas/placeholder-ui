"use client";

import { useEffect, useRef, type ComponentPropsWithoutRef } from "react";

export type GlassOrbsConfig = {
  heading: string;
  subheading: string;
  baseColor: string;
  headingColor: string;
  orbA: string;
  orbB: string;
  orbC: string;
  showPanel: boolean;
  glassTint: string;
  glassOpacity: number;
  glassBlur: number;
  glassEdge: boolean;
  animate: boolean;
  speed: number;
  height: number;
  borderRadius: number;
};

export const glassOrbsDefaults: GlassOrbsConfig = {
  // @pui-defaults-start
  heading: "Frosted glass",
  subheading: "Glowing orbs drift behind a pane of frosted glass.",
  baseColor: "#0B1020",
  headingColor: "#FFFFFF",
  orbA: "#F472B6",
  orbB: "#60A5FA",
  orbC: "#A78BFA",
  showPanel: true,
  glassTint: "#FFFFFF",
  glassOpacity: 10,
  glassBlur: 20,
  glassEdge: true,
  animate: true,
  speed: 12,
  height: 400,
  borderRadius: 24,
  // @pui-defaults-end
};

type GlassOrbsProps = Partial<GlassOrbsConfig> & ComponentPropsWithoutRef<"div">;

const ORBS = [
  { box: "left-[8%] top-[6%] w-[34%]", frames: ["translate(0%, 0%)", "translate(40%, 30%)", "translate(10%, 55%)"] },
  { box: "right-[6%] top-[18%] w-[28%]", frames: ["translate(0%, 0%)", "translate(-45%, 25%)", "translate(-15%, -20%)"] },
  { box: "left-[38%] bottom-[-8%] w-[24%]", frames: ["translate(0%, 0%)", "translate(-50%, -40%)", "translate(35%, -25%)"] },
];

/**
 * Glassmorphism: colored orbs float behind a frosted, see-through panel.
 * The orbs are decorative; the panel holds your content.
 */
export function GlassOrbs({
  heading = glassOrbsDefaults.heading,
  subheading = glassOrbsDefaults.subheading,
  baseColor = glassOrbsDefaults.baseColor,
  headingColor = glassOrbsDefaults.headingColor,
  orbA = glassOrbsDefaults.orbA,
  orbB = glassOrbsDefaults.orbB,
  orbC = glassOrbsDefaults.orbC,
  showPanel = glassOrbsDefaults.showPanel,
  glassTint = glassOrbsDefaults.glassTint,
  glassOpacity = glassOrbsDefaults.glassOpacity,
  glassBlur = glassOrbsDefaults.glassBlur,
  glassEdge = glassOrbsDefaults.glassEdge,
  animate = glassOrbsDefaults.animate,
  speed = glassOrbsDefaults.speed,
  height = glassOrbsDefaults.height,
  borderRadius = glassOrbsDefaults.borderRadius,
  className = "",
  children,
  style,
  ...props
}: GlassOrbsProps) {
  const ref = useRef<HTMLDivElement>(null);
  const colors = [orbA, orbB, orbC];

  useEffect(() => {
    const root = ref.current;
    if (!animate || !root) return;
    if (window.matchMedia?.("(prefers-reduced-motion: reduce)").matches) return;

    const orbs = Array.from(root.querySelectorAll<HTMLElement>("[data-orb]"));
    const animations = orbs.flatMap((orb, index) =>
      typeof orb.animate === "function"
        ? [
            orb.animate(
              ORBS[index].frames.map((transform) => ({ transform })),
              { duration: speed * 1000 * (1 + index * 0.3), iterations: Infinity, direction: "alternate", easing: "ease-in-out" },
            ),
          ]
        : [],
    );
    return () => animations.forEach((animation) => animation.cancel());
  }, [animate, speed]);

  const content = children ?? (
    <>
      <p className="text-4xl font-semibold tracking-tight">{heading}</p>
      {subheading && <p className="mt-2 text-sm opacity-85">{subheading}</p>}
    </>
  );

  return (
    <div
      {...props}
      ref={ref}
      className={`relative isolate flex w-full items-center justify-center overflow-hidden p-6 ${className}`}
      style={{ minHeight: height, backgroundColor: baseColor, borderRadius, ...style }}
    >
      {ORBS.map((orb, index) => (
        <span
          key={index}
          data-orb=""
          aria-hidden="true"
          className={`pointer-events-none absolute -z-10 aspect-square rounded-full ${orb.box}`}
          style={{
            background: `radial-gradient(circle at 30% 30%, color-mix(in srgb, ${colors[index]} 55%, white), ${colors[index]} 45%, color-mix(in srgb, ${colors[index]} 70%, black))`,
            boxShadow: `0 0 80px 10px color-mix(in srgb, ${colors[index]} 45%, transparent)`,
          }}
        />
      ))}

      {showPanel ? (
        <div
          className="w-full max-w-md border px-8 py-10 text-center"
          style={{
            color: headingColor,
            borderRadius: Math.max(12, borderRadius - 4),
            backgroundColor: `color-mix(in srgb, ${glassTint} ${glassOpacity}%, transparent)`,
            backdropFilter: `blur(${glassBlur}px) saturate(160%)`,
            WebkitBackdropFilter: `blur(${glassBlur}px) saturate(160%)`,
            borderColor: glassEdge ? `color-mix(in srgb, ${glassTint} 35%, transparent)` : "transparent",
            boxShadow: glassEdge
              ? `inset 0 1px 0 color-mix(in srgb, ${glassTint} 45%, transparent), 0 24px 60px -24px rgb(0 0 0 / 0.5)`
              : "0 24px 60px -24px rgb(0 0 0 / 0.5)",
          }}
        >
          {content}
        </div>
      ) : (
        <div className="text-center" style={{ color: headingColor }}>
          {content}
        </div>
      )}
    </div>
  );
}
