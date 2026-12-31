"use client";

import { useEffect, useLayoutEffect, useRef, type HTMLAttributes } from "react";

export type AnimatedCounterConfig = {
  value: number;
  prefix: string;
  suffix: string;
  decimals: number;
  separator: boolean;
  label: string;
  duration: number;
  easing: "ease-out" | "linear";
  startOnView: boolean;
  valueColor: string;
  labelColor: string;
  fontSize: number;
};

export const animatedCounterDefaults: AnimatedCounterConfig = {
  // @pui-defaults-start
  value: 48250,
  prefix: "$",
  suffix: "",
  decimals: 0,
  separator: true,
  label: "Revenue this month",
  duration: 2000,
  easing: "ease-out",
  startOnView: true,
  valueColor: "#0C0A09",
  labelColor: "#57534E",
  fontSize: 56,
  // @pui-defaults-end
};

type AnimatedCounterProps = Partial<AnimatedCounterConfig> & HTMLAttributes<HTMLDivElement>;

// useLayoutEffect warns during server rendering in older React; fall back there.
const useIsomorphicLayoutEffect = typeof window === "undefined" ? useEffect : useLayoutEffect;

/**
 * Counts up to `value` when it scrolls into view. The final value renders
 * on the server and for screen readers; only the visual digits animate.
 */
export function AnimatedCounter({
  value = animatedCounterDefaults.value,
  prefix = animatedCounterDefaults.prefix,
  suffix = animatedCounterDefaults.suffix,
  decimals = animatedCounterDefaults.decimals,
  separator = animatedCounterDefaults.separator,
  label = animatedCounterDefaults.label,
  duration = animatedCounterDefaults.duration,
  easing = animatedCounterDefaults.easing,
  startOnView = animatedCounterDefaults.startOnView,
  valueColor = animatedCounterDefaults.valueColor,
  labelColor = animatedCounterDefaults.labelColor,
  fontSize = animatedCounterDefaults.fontSize,
  className = "",
  style,
  ...props
}: AnimatedCounterProps) {
  const numberRef = useRef<HTMLSpanElement>(null);

  const format = (n: number) =>
    `${prefix}${new Intl.NumberFormat("en-US", {
      minimumFractionDigits: decimals,
      maximumFractionDigits: decimals,
      useGrouping: separator,
    }).format(n)}${suffix}`;
  const finalText = format(value);

  useIsomorphicLayoutEffect(() => {
    const element = numberRef.current;
    if (!element) return;
    if (window.matchMedia?.("(prefers-reduced-motion: reduce)").matches) return;

    // Text is written directly each frame, so counting never re-renders.
    element.textContent = format(0);
    let frame = 0;

    const run = () => {
      const start = performance.now();
      const tick = (now: number) => {
        const t = Math.min(1, (now - start) / duration);
        const eased = easing === "ease-out" ? 1 - (1 - t) ** 3 : t;
        element.textContent = format(value * eased);
        if (t < 1) frame = requestAnimationFrame(tick);
      };
      frame = requestAnimationFrame(tick);
    };

    if (!startOnView || typeof IntersectionObserver === "undefined") {
      run();
      return () => cancelAnimationFrame(frame);
    }

    const observer = new IntersectionObserver(([entry]) => {
      if (!entry.isIntersecting) return;
      observer.disconnect();
      run();
    }, { threshold: 0.4 });
    observer.observe(element);

    return () => {
      observer.disconnect();
      cancelAnimationFrame(frame);
      element.textContent = finalText;
    };
    // format/finalText derive from these values.
  }, [value, prefix, suffix, decimals, separator, duration, easing, startOnView]);

  // Big numbers get smaller on a phone, more so with more digits, instead of running off the side.
  const textSize = `min(${fontSize}px, ${Math.min(18, Math.floor(130 / finalText.length))}vw)`;

  return (
    <div {...props} className={`text-center ${className}`} style={style}>
      <p
        className="font-semibold tracking-tight tabular-nums"
        style={{ color: valueColor, fontSize: textSize, lineHeight: 1.05 }}
      >
        <span className="sr-only">{finalText}</span>
        <span ref={numberRef} aria-hidden="true">
          {finalText}
        </span>
      </p>
      {label && (
        <p className="mt-2 text-sm font-medium" style={{ color: labelColor }}>
          {label}
        </p>
      )}
    </div>
  );
}
