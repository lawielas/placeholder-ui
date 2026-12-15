"use client";

import { useEffect, useRef, type ComponentPropsWithoutRef } from "react";

export type GlowBorderCardConfig = {
  heading: string;
  text: string;
  glowColorA: string;
  glowColorB: string;
  glowColorC: string;
  backgroundColor: string;
  textColor: string;
  mutedColor: string;
  borderWidth: number;
  glow: number;
  speed: number;
  animate: boolean;
  borderRadius: number;
  width: number;
};

export const glowBorderCardDefaults: GlowBorderCardConfig = {
  // @pui-defaults-start
  heading: "Glow Border",
  text: "A rotating conic-gradient border with a soft outer glow.",
  glowColorA: "#8B5CF6",
  glowColorB: "#06B6D4",
  glowColorC: "#F472B6",
  backgroundColor: "#0A0A0A",
  textColor: "#FAFAFA",
  mutedColor: "#A3A3A3",
  borderWidth: 2,
  glow: 18,
  speed: 6,
  animate: true,
  borderRadius: 20,
  width: 340,
  // @pui-defaults-end
};

type GlowBorderCardProps = Partial<GlowBorderCardConfig> &
  ComponentPropsWithoutRef<"div">;

/** A card framed by a slowly rotating, glowing gradient border. */
export function GlowBorderCard({
  heading = glowBorderCardDefaults.heading,
  text = glowBorderCardDefaults.text,
  glowColorA = glowBorderCardDefaults.glowColorA,
  glowColorB = glowBorderCardDefaults.glowColorB,
  glowColorC = glowBorderCardDefaults.glowColorC,
  backgroundColor = glowBorderCardDefaults.backgroundColor,
  textColor = glowBorderCardDefaults.textColor,
  mutedColor = glowBorderCardDefaults.mutedColor,
  borderWidth = glowBorderCardDefaults.borderWidth,
  glow = glowBorderCardDefaults.glow,
  speed = glowBorderCardDefaults.speed,
  animate = glowBorderCardDefaults.animate,
  borderRadius = glowBorderCardDefaults.borderRadius,
  width = glowBorderCardDefaults.width,
  className = "",
  children,
  style,
  ...props
}: GlowBorderCardProps) {
  const rootRef = useRef<HTMLDivElement>(null);
  const gradient = `conic-gradient(from 0deg, ${glowColorA}, ${glowColorB}, ${glowColorC}, ${glowColorA})`;

  useEffect(() => {
    const root = rootRef.current;
    if (!animate || !root) return;
    if (window.matchMedia?.("(prefers-reduced-motion: reduce)").matches) return;

    const layers = Array.from(root.querySelectorAll<HTMLElement>("[data-spin]"));
    const animations = layers.flatMap((layer) =>
      typeof layer.animate === "function"
        ? [
            layer.animate(
              [
                { transform: "translate(-50%, -50%) rotate(0deg)" },
                { transform: "translate(-50%, -50%) rotate(360deg)" },
              ],
              { duration: speed * 1000, iterations: Infinity },
            ),
          ]
        : [],
    );
    return () => animations.forEach((animation) => animation.cancel());
  }, [animate, speed]);

  // Centered with `transform` (not Tailwind's translate utilities, which use
  // the separate `translate` property and would add to the animation's offset).
  const spinner = "pointer-events-none absolute top-1/2 left-1/2 aspect-square w-[200%]";
  const spinnerStyle = { background: gradient, transform: "translate(-50%, -50%)" };

  return (
    <div
      {...props}
      ref={rootRef}
      className={`relative isolate w-full ${className}`}
      style={{ maxWidth: width, ...style }}
    >
      {/* Outer glow: a blurred copy of the border, behind the card. */}
      {glow > 0 && (
        <div
          aria-hidden="true"
          className="absolute inset-0 -z-10 overflow-hidden opacity-70"
          style={{ borderRadius, filter: `blur(${glow}px)` }}
        >
          <div data-spin="" className={spinner} style={spinnerStyle} />
        </div>
      )}

      <div className="relative overflow-hidden" style={{ borderRadius, padding: borderWidth }}>
        <div data-spin="" aria-hidden="true" className={spinner} style={spinnerStyle} />
        <div
          className="relative space-y-2 p-7"
          style={{ backgroundColor, borderRadius: Math.max(0, borderRadius - borderWidth) }}
        >
          <h3 className="text-xl font-semibold tracking-tight" style={{ color: textColor }}>
            {heading}
          </h3>
          <p className="text-sm leading-relaxed" style={{ color: mutedColor }}>
            {text}
          </p>
          {children}
        </div>
      </div>
    </div>
  );
}
