"use client";

import { useEffect, useRef, type HTMLAttributes } from "react";

export type ShinyTextConfig = {
  text: string;
  as: "h1" | "h2" | "h3" | "p" | "span";
  textColor: string;
  shineColor: string;
  shineWidth: number;
  speed: number;
  fontSize: number;
  fontWeight: "500" | "600" | "700" | "800";
  animate: boolean;
};

export const shinyTextDefaults: ShinyTextConfig = {
  // @pui-defaults-start
  text: "Shiny text catches the light",
  as: "h2",
  textColor: "#44403C",
  shineColor: "#C4B5FD",
  shineWidth: 12,
  speed: 2600,
  fontSize: 44,
  fontWeight: "700",
  animate: true,
  // @pui-defaults-end
};

type ShinyTextProps = Partial<ShinyTextConfig> & HTMLAttributes<HTMLElement>;

/** A band of light sweeps across the letters, over and over. */
export function ShinyText({
  text = shinyTextDefaults.text,
  as: Tag = shinyTextDefaults.as,
  textColor = shinyTextDefaults.textColor,
  shineColor = shinyTextDefaults.shineColor,
  shineWidth = shinyTextDefaults.shineWidth,
  speed = shinyTextDefaults.speed,
  fontSize = shinyTextDefaults.fontSize,
  fontWeight = shinyTextDefaults.fontWeight,
  animate = shinyTextDefaults.animate,
  className = "",
  children,
  style,
  ...props
}: ShinyTextProps) {
  const ref = useRef<HTMLElement>(null);

  useEffect(() => {
    const element = ref.current;
    if (!animate || !element || typeof element.animate !== "function") return;
    if (window.matchMedia?.("(prefers-reduced-motion: reduce)").matches) return;

    const animation = element.animate(
      [{ backgroundPosition: "150% 0" }, { backgroundPosition: "-50% 0" }],
      { duration: speed, iterations: Infinity, easing: "ease-in-out" },
    );
    return () => animation.cancel();
  }, [animate, speed]);

  const half = shineWidth / 2;

  // Big text gets smaller on a phone instead of running off the side.
  const textSize = `min(${fontSize}px, 18vw)`;

  return (
    <Tag
      {...props}
      ref={ref as never}
      className={`bg-clip-text tracking-tight [overflow-wrap:anywhere] text-transparent ${className}`}
      style={{
        // The base color shows when the sheen is off-screen or animation is off.
        backgroundImage: `linear-gradient(110deg, ${textColor} ${50 - half}%, ${shineColor} 50%, ${textColor} ${50 + half}%)`,
        backgroundSize: "250% 100%",
        backgroundPosition: animate ? "150% 0" : "-50% 0",
        fontSize: textSize,
        fontWeight: Number(fontWeight),
        lineHeight: 1.15,
        ...style,
      }}
    >
      {children ?? text}
    </Tag>
  );
}
