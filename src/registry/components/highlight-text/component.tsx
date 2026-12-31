"use client";

import { useEffect, useLayoutEffect, useRef, type HTMLAttributes } from "react";

export type HighlightTextConfig = {
  before: string;
  highlight: string;
  after: string;
  as: "h1" | "h2" | "h3" | "p";
  variant: "marker" | "underline";
  textColor: string;
  highlightColor: string;
  fontSize: number;
  duration: number;
  delay: number;
  startOnView: boolean;
};

export const highlightTextDefaults: HighlightTextConfig = {
  // @pui-defaults-start
  before: "Design is not just what it looks like —",
  highlight: "it's how it works.",
  after: "",
  as: "h2",
  variant: "marker",
  textColor: "#0C0A09",
  highlightColor: "#FDE047",
  fontSize: 40,
  duration: 900,
  delay: 200,
  startOnView: true,
  // @pui-defaults-end
};

type HighlightTextProps = Partial<HighlightTextConfig> & HTMLAttributes<HTMLElement>;

const useIsomorphicLayoutEffect = typeof window === "undefined" ? useEffect : useLayoutEffect;

/**
 * A marker stroke (or underline) draws itself behind part of a sentence.
 * The highlight renders fully on the server and with reduced motion.
 */
export function HighlightText({
  before = highlightTextDefaults.before,
  highlight = highlightTextDefaults.highlight,
  after = highlightTextDefaults.after,
  as: Tag = highlightTextDefaults.as,
  variant = highlightTextDefaults.variant,
  textColor = highlightTextDefaults.textColor,
  highlightColor = highlightTextDefaults.highlightColor,
  fontSize = highlightTextDefaults.fontSize,
  duration = highlightTextDefaults.duration,
  delay = highlightTextDefaults.delay,
  startOnView = highlightTextDefaults.startOnView,
  style,
  className = "",
  ...props
}: HighlightTextProps) {
  const markRef = useRef<HTMLElement>(null);
  const height = variant === "marker" ? "100%" : "0.18em";

  useIsomorphicLayoutEffect(() => {
    const mark = markRef.current;
    if (!mark || typeof mark.animate !== "function") return;
    if (window.matchMedia?.("(prefers-reduced-motion: reduce)").matches) return;

    // Start empty before paint, then draw left to right.
    mark.style.backgroundSize = `0% ${height}`;
    let animation: Animation | undefined;

    const run = () => {
      animation = mark.animate(
        [{ backgroundSize: `0% ${height}` }, { backgroundSize: `100% ${height}` }],
        { duration, delay, easing: "cubic-bezier(0.65, 0, 0.35, 1)", fill: "forwards" },
      );
      animation.onfinish = () => {
        mark.style.backgroundSize = `100% ${height}`;
        animation?.cancel();
      };
    };

    let observer: IntersectionObserver | undefined;
    if (startOnView && typeof IntersectionObserver !== "undefined") {
      observer = new IntersectionObserver(([entry]) => {
        if (!entry.isIntersecting) return;
        observer?.disconnect();
        run();
      }, { threshold: 0.5 });
      observer.observe(mark);
    } else {
      run();
    }

    return () => {
      observer?.disconnect();
      animation?.cancel();
      mark.style.backgroundSize = `100% ${height}`;
    };
  }, [variant, duration, delay, startOnView, height]);

  // Big text gets smaller on a phone instead of running off the side.
  const textSize = `min(${fontSize}px, 18vw)`;

  return (
    <Tag
      {...props}
      className={`font-semibold tracking-tight [overflow-wrap:anywhere] text-balance ${className}`}
      style={{ color: textColor, fontSize: textSize, lineHeight: 1.25, ...style }}
    >
      {before && <>{before} </>}
      <mark
        ref={markRef}
        className="rounded-[0.2em] bg-no-repeat px-[0.1em] [box-decoration-break:clone] [-webkit-box-decoration-break:clone]"
        style={{
          color: "inherit",
          backgroundColor: "transparent",
          backgroundImage: `linear-gradient(${highlightColor}, ${highlightColor})`,
          backgroundPosition: "0 100%",
          backgroundSize: `100% ${height}`,
        }}
      >
        {highlight}
      </mark>
      {after && <> {after}</>}
    </Tag>
  );
}
