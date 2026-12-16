"use client";

import { useEffect, useRef, type ComponentPropsWithoutRef } from "react";

export type GlassCardConfig = {
  eyebrow: string;
  heading: string;
  text: string;
  textColor: string;
  stageColor: string;
  orbColorA: string;
  orbColorB: string;
  orbColorC: string;
  glassOpacity: number;
  tint: number;
  blur: number;
  saturation: number;
  borderOpacity: number;
  borderRadius: number;
  width: number;
  animate: boolean;
};

export const glassCardDefaults: GlassCardConfig = {
  // @pui-defaults-start
  eyebrow: "New release",
  heading: "Glass Card",
  text: "Frosted glass floating over soft, drifting light. Tune the blur and see through it.",
  textColor: "#FFFFFF",
  stageColor: "#120B2E",
  orbColorA: "#8B5CF6",
  orbColorB: "#EC4899",
  orbColorC: "#06B6D4",
  glassOpacity: 14,
  tint: 55,
  blur: 18,
  saturation: 160,
  borderOpacity: 28,
  borderRadius: 24,
  width: 360,
  animate: true,
  // @pui-defaults-end
};

type GlassCardProps = Partial<GlassCardConfig> & ComponentPropsWithoutRef<"div">;

const ORBS = [
  { className: "-top-10 -left-8 size-48", path: [[0, 0], [40, 30], [10, 60]] },
  { className: "-right-10 -bottom-12 size-56", path: [[0, 0], [-50, -20], [-20, -50]] },
  { className: "top-1/3 right-1/4 size-32", path: [[0, 0], [-30, 40], [30, 20]] },
];

/**
 * Glassmorphism: a translucent, blurred panel over its own colorful stage,
 * so the effect works on any page background.
 */
export function GlassCard({
  eyebrow = glassCardDefaults.eyebrow,
  heading = glassCardDefaults.heading,
  text = glassCardDefaults.text,
  textColor = glassCardDefaults.textColor,
  stageColor = glassCardDefaults.stageColor,
  orbColorA = glassCardDefaults.orbColorA,
  orbColorB = glassCardDefaults.orbColorB,
  orbColorC = glassCardDefaults.orbColorC,
  glassOpacity = glassCardDefaults.glassOpacity,
  tint = glassCardDefaults.tint,
  blur = glassCardDefaults.blur,
  saturation = glassCardDefaults.saturation,
  borderOpacity = glassCardDefaults.borderOpacity,
  borderRadius = glassCardDefaults.borderRadius,
  width = glassCardDefaults.width,
  animate = glassCardDefaults.animate,
  className = "",
  children,
  style,
  ...props
}: GlassCardProps) {
  const stageRef = useRef<HTMLDivElement>(null);
  const colors = [orbColorA, orbColorB, orbColorC];

  // Let the orbs drift slowly (Web Animations API, no CSS keyframes needed).
  useEffect(() => {
    const stage = stageRef.current;
    if (!animate || !stage) return;
    if (window.matchMedia?.("(prefers-reduced-motion: reduce)").matches) return;

    const orbs = Array.from(stage.querySelectorAll<HTMLElement>("[data-orb]"));
    const animations = orbs.flatMap((orb, index) =>
      typeof orb.animate === "function"
        ? [
            orb.animate(
              ORBS[index].path.map(([x, y]) => ({ transform: `translate(${x}px, ${y}px)` })),
              { duration: 9000 + index * 2500, iterations: Infinity, direction: "alternate", easing: "ease-in-out" },
            ),
          ]
        : [],
    );
    return () => animations.forEach((animation) => animation.cancel());
  }, [animate]);

  return (
    <div
      {...props}
      ref={stageRef}
      className={`relative isolate grid w-full place-items-center overflow-hidden p-10 ${className}`}
      style={{ maxWidth: width + 80, backgroundColor: stageColor, borderRadius: borderRadius + 12, ...style }}
    >
      {ORBS.map((orb, index) => (
        <span
          key={index}
          data-orb=""
          aria-hidden="true"
          className={`pointer-events-none absolute -z-10 rounded-full blur-2xl ${orb.className}`}
          style={{ backgroundColor: colors[index], opacity: 0.85 }}
        />
      ))}

      <div
        className="w-full space-y-2 p-7 shadow-[0_8px_32px_rgb(0_0_0/0.25)]"
        style={{
          color: textColor,
          borderRadius,
          // Smoked glass: a tint of the stage color mutes the lights drifting
          // behind, so text stays readable wherever they are; white frost on top.
          backgroundColor: `color-mix(in srgb, ${stageColor} ${tint}%, transparent)`,
          backgroundImage: `linear-gradient(color-mix(in srgb, #ffffff ${glassOpacity}%, transparent), color-mix(in srgb, #ffffff ${glassOpacity}%, transparent))`,
          border: `1px solid color-mix(in srgb, #ffffff ${borderOpacity}%, transparent)`,
          backdropFilter: `blur(${blur}px) saturate(${saturation}%)`,
          WebkitBackdropFilter: `blur(${blur}px) saturate(${saturation}%)`,
        }}
      >
        {eyebrow && (
          <p className="text-xs font-semibold tracking-widest uppercase">{eyebrow}</p>
        )}
        <h3 className="text-2xl font-semibold tracking-tight">{heading}</h3>
        <p className="text-sm leading-relaxed">{text}</p>
        {children}
      </div>
    </div>
  );
}
