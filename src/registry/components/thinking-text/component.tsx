"use client";

import { useEffect, useRef, type HTMLAttributes } from "react";

export type ThinkingTextConfig = {
  text: string;
  as: "p" | "span" | "h2" | "h3";
  baseColor: string;
  pulseColor: string;
  width: number;
  speed: number;
  pause: number;
  lift: boolean;
  glow: boolean;
  animate: boolean;
  fontSize: number;
};

export const thinkingTextDefaults: ThinkingTextConfig = {
  // @pui-defaults-start
  text: "Thinking through your request…",
  as: "p",
  baseColor: "#57534E",
  pulseColor: "#7C3AED",
  width: 6,
  speed: 45,
  pause: 600,
  lift: true,
  glow: true,
  animate: true,
  fontSize: 18,
  // @pui-defaults-end
};

type ThinkingTextProps = Partial<ThinkingTextConfig> & HTMLAttributes<HTMLElement>;

/** User-perceived characters, so accents and emoji stay whole. */
function graphemes(text: string) {
  if (typeof Intl !== "undefined" && "Segmenter" in Intl) {
    return [...new Intl.Segmenter(undefined, { granularity: "grapheme" }).segment(text)].map((part) => part.segment);
  }
  return Array.from(text);
}

/**
 * A status line with a pulse of color traveling through it, letter by
 * letter, while something is working. Every letter runs one looping
 * timeline of the same length with its peak shifted by position, so the
 * wave stays in step. It's a polite live region (the sentence is read once,
 * and again only if the text changes); the letters are hidden from screen
 * readers. Still, in the base color, with reduced motion.
 */
export function ThinkingText({
  text = thinkingTextDefaults.text,
  as: Tag = thinkingTextDefaults.as,
  baseColor = thinkingTextDefaults.baseColor,
  pulseColor = thinkingTextDefaults.pulseColor,
  width = thinkingTextDefaults.width,
  speed = thinkingTextDefaults.speed,
  pause = thinkingTextDefaults.pause,
  lift = thinkingTextDefaults.lift,
  glow = thinkingTextDefaults.glow,
  animate = thinkingTextDefaults.animate,
  fontSize = thinkingTextDefaults.fontSize,
  className = "",
  style,
  ...props
}: ThinkingTextProps) {
  const lettersRef = useRef<HTMLSpanElement>(null);
  // Words keep their letters together, so lines only wrap between words.
  const words = text.split(/(\s+)/).filter(Boolean);

  useEffect(() => {
    const container = lettersRef.current;
    if (!animate || !container) return;
    if (window.matchMedia?.("(prefers-reduced-motion: reduce)").matches) return;

    const spans = [...container.querySelectorAll<HTMLElement>("[data-letter]")];
    if (spans.length === 0 || typeof spans[0].animate !== "function") return;

    // One cycle: the pulse crosses every letter (plus its own width), then rests.
    const sweep = (spans.length + width) * speed;
    const total = sweep + pause;
    const half = (width / 2) * speed;
    const at = (ms: number) => Math.min(1, Math.max(0, ms / total));
    const rest = { color: baseColor, transform: "translateY(0)", textShadow: "0 0 0 transparent" };
    const peak = {
      color: pulseColor,
      transform: lift ? "translateY(-0.08em)" : "translateY(0)",
      textShadow: glow ? `0 0 0.45em color-mix(in srgb, ${pulseColor} 55%, transparent)` : "0 0 0 transparent",
    };

    const animations = spans.map((span, index) => {
      const center = (index + width / 2) * speed;
      return span.animate(
        [
          { ...rest, offset: 0 },
          { ...rest, offset: at(center - half) },
          { ...peak, offset: at(center) },
          { ...rest, offset: at(center + half) },
          { ...rest, offset: 1 },
        ],
        { duration: total, iterations: Infinity, easing: "linear" },
      );
    });
    return () => animations.forEach((animation) => animation.cancel());
  }, [text, animate, baseColor, pulseColor, width, speed, pause, lift, glow]);

  return (
    <Tag
      {...props}
      role="status"
      className={`m-0 font-medium ${className}`}
      style={{ color: baseColor, fontSize, ...style }}
    >
      <span className="sr-only">{text}</span>
      <span ref={lettersRef} aria-hidden="true">
        {words.map((word, wordIndex) =>
          /^\s+$/.test(word) ? (
            " "
          ) : (
            <span key={wordIndex} className="inline-block whitespace-nowrap">
              {graphemes(word).map((letter, index) => (
                <span key={index} data-letter="" className="inline-block">
                  {letter}
                </span>
              ))}
            </span>
          ),
        )}
      </span>
    </Tag>
  );
}
