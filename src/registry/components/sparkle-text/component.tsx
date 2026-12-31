"use client";

import { useEffect, useState, type HTMLAttributes } from "react";

export type SparkleTextConfig = {
  text: string;
  as: "h1" | "h2" | "h3" | "p" | "span";
  textColor: string;
  sparkleColor: string;
  frequency: number;
  sparkleSize: number;
  fontSize: number;
};

export const sparkleTextDefaults: SparkleTextConfig = {
  // @pui-defaults-start
  text: "Something magical",
  as: "h2",
  textColor: "#1C1917",
  sparkleColor: "#F59E0B",
  frequency: 220,
  sparkleSize: 26,
  fontSize: 48,
  // @pui-defaults-end
};

type SparkleTextProps = Partial<SparkleTextConfig> & HTMLAttributes<HTMLElement>;

type Sparkle = { id: number; x: number; y: number; size: number; rotate: number };

const LIFETIME = 900;
const STAR = "M12 0 C13 7 17 11 24 12 C17 13 13 17 12 24 C11 17 7 13 0 12 C7 11 11 7 12 0Z";

/**
 * Text with little stars that twinkle in and out around it. Sparkles only
 * appear in the browser after load (so the server HTML is just the text)
 * and never with reduced motion. They're decorative and hidden from
 * screen readers; the text itself is ordinary text.
 */
export function SparkleText({
  text = sparkleTextDefaults.text,
  as: Tag = sparkleTextDefaults.as,
  textColor = sparkleTextDefaults.textColor,
  sparkleColor = sparkleTextDefaults.sparkleColor,
  frequency = sparkleTextDefaults.frequency,
  sparkleSize = sparkleTextDefaults.sparkleSize,
  fontSize = sparkleTextDefaults.fontSize,
  className = "",
  style,
  ...props
}: SparkleTextProps) {
  const [sparkles, setSparkles] = useState<Sparkle[]>([]);

  useEffect(() => {
    if (window.matchMedia?.("(prefers-reduced-motion: reduce)").matches) return;
    let next = 0;
    // Only as many as can still be visible: each lives LIFETIME ms.
    const keep = Math.ceil(LIFETIME / frequency) + 1;
    const spawn = () => {
      const sparkle: Sparkle = {
        id: next++,
        x: Math.random() * 100,
        y: Math.random() * 100,
        size: sparkleSize * (0.55 + Math.random() * 0.6),
        rotate: Math.random() * 90,
      };
      setSparkles((current) => [...current.slice(-(keep - 1)), sparkle]);
    };
    const timer = setInterval(spawn, frequency);
    return () => clearInterval(timer);
  }, [frequency, sparkleSize]);

  // Big text gets smaller on a phone instead of running off the side.
  const textSize = `min(${fontSize}px, 18vw)`;

  return (
    <Tag {...props} className={`relative inline-block font-bold tracking-tight [overflow-wrap:anywhere] ${className}`} style={{ color: textColor, fontSize: textSize, lineHeight: 1.15, ...style }}>
      <span aria-hidden="true" className="pointer-events-none absolute -inset-[0.25em] z-10">
        {sparkles.map((sparkle) => (
          <svg
            key={sparkle.id}
            viewBox="0 0 24 24"
            width={sparkle.size}
            height={sparkle.size}
            className="absolute"
            style={{
              left: `${sparkle.x}%`,
              top: `${sparkle.y}%`,
              translate: "-50% -50%",
              rotate: `${sparkle.rotate}deg`,
              scale: "0",
            }}
            ref={(node) => {
              if (!node || node.dataset.started || typeof node.animate !== "function") return;
              node.dataset.started = "true";
              node.animate(
                [
                  { scale: "0", rotate: `${sparkle.rotate}deg`, opacity: 0 },
                  { scale: "1", rotate: `${sparkle.rotate + 45}deg`, opacity: 1, offset: 0.5 },
                  { scale: "0", rotate: `${sparkle.rotate + 90}deg`, opacity: 0 },
                ],
                { duration: LIFETIME, easing: "ease-in-out", fill: "forwards" },
              );
            }}
          >
            <path d={STAR} fill={sparkleColor} />
          </svg>
        ))}
      </span>
      <span className="relative">{text}</span>
    </Tag>
  );
}
