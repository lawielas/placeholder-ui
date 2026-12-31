"use client";

import { useEffect, useLayoutEffect, useRef, type HTMLAttributes } from "react";

export type RevealTextConfig = {
  text: string;
  as: "h1" | "h2" | "h3" | "p";
  splitBy: "words" | "letters";
  effect: "rise" | "blur" | "fade";
  textColor: string;
  fontSize: number;
  stagger: number;
  duration: number;
  startOnView: boolean;
};

export const revealTextDefaults: RevealTextConfig = {
  // @pui-defaults-start
  text: "Every word arrives in its own time.",
  as: "h2",
  splitBy: "words",
  effect: "rise",
  textColor: "#0C0A09",
  fontSize: 44,
  stagger: 70,
  duration: 700,
  startOnView: true,
  // @pui-defaults-end
};

type RevealTextProps = Partial<RevealTextConfig> & HTMLAttributes<HTMLElement>;

const useIsomorphicLayoutEffect = typeof window === "undefined" ? useEffect : useLayoutEffect;

const KEYFRAMES = {
  rise: [
    { opacity: 0, transform: "translateY(0.45em)" },
    { opacity: 1, transform: "translateY(0)" },
  ],
  blur: [
    { opacity: 0, filter: "blur(10px)", transform: "scale(1.05)" },
    { opacity: 1, filter: "blur(0)", transform: "scale(1)" },
  ],
  fade: [{ opacity: 0 }, { opacity: 1 }],
};

/**
 * Reveals text piece by piece when it scrolls into view. The full sentence
 * renders on the server and for screen readers; only the visual pieces move.
 */
export function RevealText({
  text = revealTextDefaults.text,
  as: Tag = revealTextDefaults.as,
  splitBy = revealTextDefaults.splitBy,
  effect = revealTextDefaults.effect,
  textColor = revealTextDefaults.textColor,
  fontSize = revealTextDefaults.fontSize,
  stagger = revealTextDefaults.stagger,
  duration = revealTextDefaults.duration,
  startOnView = revealTextDefaults.startOnView,
  className = "",
  style,
  ...props
}: RevealTextProps) {
  const ref = useRef<HTMLElement>(null);
  const words = text.split(/\s+/).filter(Boolean);

  useIsomorphicLayoutEffect(() => {
    const root = ref.current;
    if (!root || typeof root.animate !== "function") return;
    if (window.matchMedia?.("(prefers-reduced-motion: reduce)").matches) return;

    const pieces = Array.from(root.querySelectorAll<HTMLElement>("[data-piece]"));
    // Hide before paint, then animate each piece in.
    pieces.forEach((piece) => (piece.style.opacity = "0"));
    let animations: Animation[] = [];

    const run = () => {
      animations = pieces.map((piece, index) => {
        const animation = piece.animate(KEYFRAMES[effect], {
          duration,
          delay: index * stagger,
          easing: "cubic-bezier(0.22, 1, 0.36, 1)",
          fill: "both",
        });
        animation.onfinish = () => {
          piece.style.opacity = "";
          animation.cancel();
        };
        return animation;
      });
    };

    let observer: IntersectionObserver | undefined;
    if (startOnView && typeof IntersectionObserver !== "undefined") {
      observer = new IntersectionObserver(([entry]) => {
        if (!entry.isIntersecting) return;
        observer?.disconnect();
        run();
      }, { threshold: 0.3 });
      observer.observe(root);
    } else {
      run();
    }

    return () => {
      observer?.disconnect();
      animations.forEach((animation) => animation.cancel());
      pieces.forEach((piece) => (piece.style.opacity = ""));
    };
  }, [text, splitBy, effect, stagger, duration, startOnView]);

  // Big text gets smaller on a phone instead of running off the side.
  const textSize = `min(${fontSize}px, 18vw)`;

  return (
    <Tag
      {...props}
      ref={ref as never}
      className={`font-semibold tracking-tight [overflow-wrap:anywhere] text-balance ${className}`}
      style={{ color: textColor, fontSize: textSize, lineHeight: 1.15, ...style }}
    >
      <span className="sr-only">{text}</span>
      <span aria-hidden="true">
        {words.map((word, wordIndex) => (
          <span key={wordIndex}>
            <span className="inline-block">
              {splitBy === "letters" ? (
                [...word].map((letter, letterIndex) => (
                  <span key={letterIndex} data-piece="" className="inline-block">
                    {letter}
                  </span>
                ))
              ) : (
                <span data-piece="" className="inline-block">
                  {word}
                </span>
              )}
            </span>
            {wordIndex < words.length - 1 && " "}
          </span>
        ))}
      </span>
    </Tag>
  );
}
