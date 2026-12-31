"use client";

import { useEffect, useState, type HTMLAttributes } from "react";

export type TypewriterTextConfig = {
  prefix: string;
  phrases: string[];
  as: "h1" | "h2" | "p";
  textColor: string;
  accentColor: string;
  fontSize: number;
  typingSpeed: number;
  deletingSpeed: number;
  pause: number;
  loop: boolean;
  cursor: boolean;
};

export const typewriterTextDefaults: TypewriterTextConfig = {
  // @pui-defaults-start
  prefix: "Components that",
  phrases: ["feel alive", "you can own", "ship today"],
  as: "h2",
  textColor: "#0C0A09",
  accentColor: "#6D28D9",
  fontSize: 40,
  typingSpeed: 70,
  deletingSpeed: 35,
  pause: 1600,
  loop: true,
  cursor: true,
  // @pui-defaults-end
};

type TypewriterTextProps = Partial<TypewriterTextConfig> & HTMLAttributes<HTMLElement>;

/**
 * Types and deletes phrases in turn. Screen readers get the full sentence
 * once; the animated text is hidden from them. With reduced motion, the
 * first phrase is shown without typing.
 */
export function TypewriterText({
  prefix = typewriterTextDefaults.prefix,
  phrases: phrasesText = typewriterTextDefaults.phrases,
  as: Tag = typewriterTextDefaults.as,
  textColor = typewriterTextDefaults.textColor,
  accentColor = typewriterTextDefaults.accentColor,
  fontSize = typewriterTextDefaults.fontSize,
  typingSpeed = typewriterTextDefaults.typingSpeed,
  deletingSpeed = typewriterTextDefaults.deletingSpeed,
  pause = typewriterTextDefaults.pause,
  loop = typewriterTextDefaults.loop,
  cursor = typewriterTextDefaults.cursor,
  className = "",
  style,
  ...props
}: TypewriterTextProps) {
  const phrases = phrasesText
    .map((phrase) => phrase.trim())
    .filter(Boolean);
  const phraseKey = phrases.join("\u0000");

  // Start with the first phrase fully typed (also what renders on the server).
  const [state, setState] = useState({ index: 0, length: phrases[0]?.length ?? 0, deleting: false });

  useEffect(() => {
    if (phrases.length === 0) return;
    if (window.matchMedia?.("(prefers-reduced-motion: reduce)").matches) return;

    const phrase = phrases[state.index] ?? "";
    const isLast = state.index === phrases.length - 1;
    let delay: number;
    let next: typeof state;

    if (!state.deleting && state.length < phrase.length) {
      delay = typingSpeed;
      next = { ...state, length: state.length + 1 };
    } else if (!state.deleting) {
      if (!loop && isLast) return;
      delay = pause;
      next = { ...state, deleting: true };
    } else if (state.length > 0) {
      delay = deletingSpeed;
      next = { ...state, length: state.length - 1 };
    } else {
      delay = typingSpeed;
      next = { index: (state.index + 1) % phrases.length, length: 0, deleting: false };
    }

    const timeout = setTimeout(() => setState(next), delay);
    return () => clearTimeout(timeout);
    // phraseKey stands in for the phrases array.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [state, phraseKey, typingSpeed, deletingSpeed, pause, loop]);

  const typed = (phrases[state.index] ?? "").slice(0, state.length);

  // Big text gets smaller on a phone instead of running off the side.
  const textSize = `min(${fontSize}px, 18vw)`;

  return (
    <Tag
      {...props}
      className={`font-semibold tracking-tight [overflow-wrap:anywhere] ${className}`}
      style={{ color: textColor, fontSize: textSize, lineHeight: 1.15, ...style }}
    >
      <span className="sr-only">
        {prefix} {phrases.join(", ")}
      </span>
      <span aria-hidden="true">
        {prefix}{prefix && " "}
        <span style={{ color: accentColor }}>{typed}</span>
        {cursor && (
          <span
            className="ml-0.5 inline-block w-[0.08em] animate-pulse align-[-0.1em] motion-reduce:animate-none"
            style={{ height: "1em", backgroundColor: accentColor }}
          />
        )}
      </span>
    </Tag>
  );
}
