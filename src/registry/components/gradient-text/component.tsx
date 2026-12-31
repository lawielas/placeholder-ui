"use client";

import { useEffect, useRef, type HTMLAttributes } from "react";

export type GradientTextConfig = {
  text: string;
  as: "h1" | "h2" | "h3" | "p";
  colorFrom: string;
  colorVia: string;
  colorTo: string;
  angle: number;
  fontSize: number;
  fontWeight: "400" | "500" | "600" | "700" | "800";
  letterSpacing: number;
  animate: boolean;
  duration: number;
};

export const gradientTextDefaults: GradientTextConfig = {
  // @pui-defaults-start
  text: "Build something beautiful",
  as: "h2",
  colorFrom: "#6D28D9",
  colorVia: "#DB2777",
  colorTo: "#F59E0B",
  angle: 90,
  fontSize: 48,
  fontWeight: "700",
  letterSpacing: -1,
  animate: true,
  duration: 6000,
  // @pui-defaults-end
};

type GradientTextProps = Partial<GradientTextConfig> & HTMLAttributes<HTMLElement>;

export function GradientText({
  text = gradientTextDefaults.text,
  as: Tag = gradientTextDefaults.as,
  colorFrom = gradientTextDefaults.colorFrom,
  colorVia = gradientTextDefaults.colorVia,
  colorTo = gradientTextDefaults.colorTo,
  angle = gradientTextDefaults.angle,
  fontSize = gradientTextDefaults.fontSize,
  fontWeight = gradientTextDefaults.fontWeight,
  letterSpacing = gradientTextDefaults.letterSpacing,
  animate = gradientTextDefaults.animate,
  duration = gradientTextDefaults.duration,
  className = "",
  children,
  style,
  ...props
}: GradientTextProps) {
  const ref = useRef<HTMLElement>(null);

  // Slide the oversized gradient back and forth with the Web Animations API.
  useEffect(() => {
    const element = ref.current;
    if (!animate || !element || typeof element.animate !== "function") return;
    if (window.matchMedia?.("(prefers-reduced-motion: reduce)").matches) return;

    const animation = element.animate(
      [{ backgroundPosition: "0% 50%" }, { backgroundPosition: "100% 50%" }],
      { duration, iterations: Infinity, direction: "alternate", easing: "ease-in-out" },
    );
    return () => animation.cancel();
  }, [animate, duration]);

  // Big text gets smaller on a phone instead of running off the side.
  const textSize = `min(${fontSize}px, 18vw)`;

  return (
    <Tag
      {...props}
      ref={ref as never}
      className={`bg-clip-text leading-tight [overflow-wrap:anywhere] text-balance text-transparent ${className}`}
      style={{
        backgroundImage: `linear-gradient(${angle}deg, ${colorFrom}, ${colorVia}, ${colorTo}, ${colorFrom})`,
        backgroundSize: animate ? "200% 100%" : "100% 100%",
        fontSize: textSize,
        fontWeight: Number(fontWeight),
        letterSpacing,
        ...style,
      }}
    >
      {children ?? text}
    </Tag>
  );
}
