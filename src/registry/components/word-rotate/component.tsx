"use client";

import { useEffect, useState, type HTMLAttributes } from "react";

export type WordRotateConfig = {
  prefix: string;
  words: string[];
  suffix: string;
  as: "h1" | "h2" | "h3" | "p";
  effect: "slide" | "fade" | "flip";
  interval: number;
  textColor: string;
  accentColor: string;
  fontSize: number;
};

export const wordRotateDefaults: WordRotateConfig = {
  // @pui-defaults-start
  prefix: "Build",
  words: ["faster", "smarter", "together", "beautifully"],
  suffix: "",
  as: "h2",
  effect: "slide",
  interval: 2200,
  textColor: "#0C0A09",
  accentColor: "#7C3AED",
  fontSize: 48,
  // @pui-defaults-end
};

type WordRotateProps = Partial<WordRotateConfig> & HTMLAttributes<HTMLElement>;

const EFFECTS = {
  slide: { enter: "translate-y-full opacity-0", active: "translate-y-0 opacity-100", exit: "-translate-y-full opacity-0" },
  fade: { enter: "opacity-0 blur-sm", active: "opacity-100 blur-0", exit: "opacity-0 blur-sm" },
  flip: { enter: "[transform:rotateX(90deg)] opacity-0", active: "[transform:rotateX(0deg)] opacity-100", exit: "[transform:rotateX(-90deg)] opacity-0" },
};

/**
 * Cycles one word in a sentence. All words share one grid cell, so the
 * width stays steady (no layout shift). Screen readers hear the sentence
 * once instead of every change.
 */
export function WordRotate({
  prefix = wordRotateDefaults.prefix,
  words: wordsText = wordRotateDefaults.words,
  suffix = wordRotateDefaults.suffix,
  as: Tag = wordRotateDefaults.as,
  effect = wordRotateDefaults.effect,
  interval = wordRotateDefaults.interval,
  textColor = wordRotateDefaults.textColor,
  accentColor = wordRotateDefaults.accentColor,
  fontSize = wordRotateDefaults.fontSize,
  className = "",
  style,
  ...props
}: WordRotateProps) {
  const words = wordsText
    .map((word) => word.trim())
    .filter(Boolean);
  const [index, setIndex] = useState(0);
  const classes = EFFECTS[effect];

  useEffect(() => {
    if (words.length < 2) return;
    if (window.matchMedia?.("(prefers-reduced-motion: reduce)").matches) return;
    const timer = setInterval(() => setIndex((current) => (current + 1) % words.length), interval);
    return () => clearInterval(timer);
  }, [words.length, interval]);

  const active = index % Math.max(1, words.length);
  const previous = (active - 1 + words.length) % Math.max(1, words.length);

  // Big text gets smaller on a phone instead of running off the side.
  const textSize = `min(${fontSize}px, 18vw)`;

  return (
    <Tag
      {...props}
      className={`font-semibold tracking-tight [overflow-wrap:anywhere] ${className}`}
      style={{ color: textColor, fontSize: textSize, lineHeight: 1.15, ...style }}
    >
      <span className="sr-only">
        {[prefix, words.join(", "), suffix].filter(Boolean).join(" ")}
      </span>
      <span aria-hidden="true">
        {prefix && <>{prefix} </>}
        <span className="inline-grid overflow-hidden align-bottom [perspective:600px]" style={{ color: accentColor }}>
          {words.map((word, wordIndex) => (
            <span
              key={`${word}-${wordIndex}`}
              className={`[grid-area:1/1] whitespace-nowrap transition-all duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] motion-reduce:transition-none ${
                wordIndex === active ? classes.active : wordIndex === previous ? classes.exit : classes.enter
              }`}
            >
              {word}
            </span>
          ))}
        </span>
        {suffix && <> {suffix}</>}
      </span>
    </Tag>
  );
}
