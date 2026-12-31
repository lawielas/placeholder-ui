"use client";

import { useEffect, useLayoutEffect, useRef, type HTMLAttributes } from "react";

export type ScrambleTextConfig = {
  text: string;
  as: "h1" | "h2" | "h3" | "p";
  characters: "letters" | "symbols" | "binary";
  font: "mono" | "sans";
  textColor: string;
  scrambleColor: string;
  fontSize: number;
  duration: number;
  startOnView: boolean;
  scrambleOnHover: boolean;
};

export const scrambleTextDefaults: ScrambleTextConfig = {
  // @pui-defaults-start
  text: "Decrypting the future",
  as: "h2",
  characters: "symbols",
  font: "mono",
  textColor: "#0C0A09",
  scrambleColor: "#7C3AED",
  fontSize: 36,
  duration: 1400,
  startOnView: true,
  scrambleOnHover: true,
  // @pui-defaults-end
};

type ScrambleTextProps = Partial<ScrambleTextConfig> & HTMLAttributes<HTMLElement>;

const useIsomorphicLayoutEffect = typeof window === "undefined" ? useEffect : useLayoutEffect;

const CHARSETS = {
  letters: "ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz",
  symbols: "!<>-_\\/[]{}—=+*^?#%&$@",
  binary: "01",
};

/**
 * Random characters settle into the real text, left to right. Screen readers
 * only get the real text; the scrambling is visual.
 */
export function ScrambleText({
  text = scrambleTextDefaults.text,
  as: Tag = scrambleTextDefaults.as,
  characters = scrambleTextDefaults.characters,
  font = scrambleTextDefaults.font,
  textColor = scrambleTextDefaults.textColor,
  scrambleColor = scrambleTextDefaults.scrambleColor,
  fontSize = scrambleTextDefaults.fontSize,
  duration = scrambleTextDefaults.duration,
  startOnView = scrambleTextDefaults.startOnView,
  scrambleOnHover = scrambleTextDefaults.scrambleOnHover,
  className = "",
  style,
  onPointerEnter,
  ...props
}: ScrambleTextProps) {
  const rootRef = useRef<HTMLElement>(null);
  const doneRef = useRef<HTMLSpanElement>(null);
  const restRef = useRef<HTMLSpanElement>(null);
  const runRef = useRef<() => void>(() => {});

  useIsomorphicLayoutEffect(() => {
    const root = rootRef.current;
    const done = doneRef.current;
    const rest = restRef.current;
    if (!root || !done || !rest) return;
    if (window.matchMedia?.("(prefers-reduced-motion: reduce)").matches) return;

    const charset = CHARSETS[characters];
    const random = () => charset[Math.floor(Math.random() * charset.length)];
    let frame = 0;

    // Text is written directly each frame, so scrambling never re-renders.
    const run = () => {
      cancelAnimationFrame(frame);
      const start = performance.now();
      const tick = (now: number) => {
        const progress = Math.min(1, (now - start) / duration);
        const settled = Math.floor(progress * text.length);
        done.textContent = text.slice(0, settled);
        rest.textContent = [...text.slice(settled)]
          .map((char) => (char === " " ? " " : random()))
          .join("");
        if (progress < 1) frame = requestAnimationFrame(tick);
      };
      frame = requestAnimationFrame(tick);
    };
    runRef.current = run;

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
      cancelAnimationFrame(frame);
      runRef.current = () => {};
      done.textContent = text;
      rest.textContent = "";
    };
  }, [text, characters, duration, startOnView]);

  // Big text gets smaller on a phone instead of running off the side.
  const textSize = `min(${fontSize}px, 18vw)`;

  return (
    <Tag
      {...props}
      ref={rootRef as never}
      onPointerEnter={(event) => {
        onPointerEnter?.(event);
        if (scrambleOnHover) runRef.current();
      }}
      className={`font-semibold tracking-tight [overflow-wrap:anywhere] ${font === "mono" ? "font-mono" : ""} ${className}`}
      style={{ color: textColor, fontSize: textSize, lineHeight: 1.2, ...style }}
    >
      <span className="sr-only">{text}</span>
      <span aria-hidden="true">
        <span ref={doneRef}>{text}</span>
        <span ref={restRef} style={{ color: scrambleColor }} />
      </span>
    </Tag>
  );
}
