"use client";

import { useEffect, useRef, useState, type HTMLAttributes } from "react";

export type CountdownConfig = {
  label: string;
  target: string;
  endText: string;
  showSeconds: boolean;
  variant: "cards" | "inline";
  textColor: string;
  cardColor: string;
  cardTextColor: string;
  fontSize: number;
};

export const countdownDefaults: CountdownConfig = {
  // @pui-defaults-start
  label: "Launching in",
  target: "",
  endText: "We're live!",
  showSeconds: true,
  variant: "cards",
  textColor: "#1C1917",
  cardColor: "#1C1917",
  cardTextColor: "#FAFAF9",
  fontSize: 40,
  // @pui-defaults-end
};

type CountdownProps = Partial<CountdownConfig> &
  HTMLAttributes<HTMLDivElement> & {
    /** Called once when the countdown reaches zero. */
    onEnd?: () => void;
  };

const UNITS = [
  { key: "days", label: "Days", ms: 86_400_000 },
  { key: "hours", label: "Hours", ms: 3_600_000 },
  { key: "minutes", label: "Minutes", ms: 60_000 },
  { key: "seconds", label: "Seconds", ms: 1_000 },
] as const;

/** Without a target, count down to 7½ days after the page opened (a demo). */
const DEMO_MS = 7.5 * 86_400_000;

function split(remaining: number) {
  let rest = Math.max(0, remaining);
  return UNITS.map((unit) => {
    const value = Math.floor(rest / unit.ms);
    rest -= value * unit.ms;
    return { ...unit, value };
  });
}

function spoken(parts: ReturnType<typeof split>) {
  const words = parts
    .filter((part) => part.key !== "seconds" && part.value > 0)
    .map((part) => `${part.value} ${part.value === 1 ? part.label.slice(0, -1).toLowerCase() : part.label.toLowerCase()}`);
  return words.length ? words.join(", ") : "less than a minute";
}

/**
 * Counts down to a date and time. Each digit slides in as it changes.
 * Screen readers get a timer with a calm sentence that changes once a
 * minute, not every second. Time depends on the visitor's clock, so the
 * server renders placeholders and the numbers appear in the browser.
 */
export function Countdown({
  label = countdownDefaults.label,
  target = countdownDefaults.target,
  endText = countdownDefaults.endText,
  showSeconds = countdownDefaults.showSeconds,
  variant = countdownDefaults.variant,
  textColor = countdownDefaults.textColor,
  cardColor = countdownDefaults.cardColor,
  cardTextColor = countdownDefaults.cardTextColor,
  fontSize = countdownDefaults.fontSize,
  onEnd,
  className = "",
  style,
  ...props
}: CountdownProps) {
  const [now, setNow] = useState<number | null>(null);
  const [demoEnd, setDemoEnd] = useState<number | null>(null);
  const ended = useRef(false);

  useEffect(() => {
    const tick = () => {
      const time = Date.now();
      setNow(time);
      setDemoEnd((current) => current ?? time + DEMO_MS);
    };
    const first = setTimeout(tick, 0);
    const timer = setInterval(tick, 1000);
    return () => {
      clearTimeout(first);
      clearInterval(timer);
    };
  }, []);

  const parsed = target ? Date.parse(target) : NaN;
  const end = Number.isFinite(parsed) ? parsed : demoEnd;
  const remaining = now !== null && end !== null ? end - now : null;
  const done = remaining !== null && remaining <= 0;

  useEffect(() => {
    if (done && !ended.current) {
      ended.current = true;
      onEnd?.();
    }
    if (!done) ended.current = false;
  }, [done, onEnd]);

  const parts = split(remaining ?? 0).filter((part) => showSeconds || part.key !== "seconds");
  const minuteKey = remaining === null ? "" : spoken(split(remaining));

  // Big text gets smaller on a phone instead of running off the side.
  const textSize = `min(${fontSize}px, 11vw)`;

  return (
    <div {...props} className={`inline-flex flex-col items-center gap-3 text-center ${className}`} style={{ color: textColor, ...style }}>
      {label && !done && <p className="text-sm font-semibold tracking-wide uppercase opacity-90">{label}</p>}

      <div role="timer" aria-live="off" aria-atomic="true" className="sr-only">
        {remaining === null ? label : done ? endText : `${label} ${minuteKey}`}
      </div>

      {done ? (
        <p aria-hidden="true" className="font-semibold tracking-tight" style={{ fontSize: textSize }}>
          {endText}
        </p>
      ) : (
        <div aria-hidden="true" className={`flex items-start ${variant === "cards" ? "gap-3" : "gap-1"}`}>
          {parts.map((part, index) => {
            const digits = remaining === null ? "--" : String(part.value).padStart(2, "0");
            return (
              <div key={part.key} className="flex items-start">
                {variant === "inline" && index > 0 && (
                  <span className="px-1 font-semibold opacity-60" style={{ fontSize: textSize }}>
                    :
                  </span>
                )}
                <div className="flex flex-col items-center gap-1.5">
                  <span
                    className={`relative flex overflow-hidden font-semibold tabular-nums ${variant === "cards" ? "rounded-xl px-3 py-2 shadow-lg" : ""}`}
                    style={{
                      fontSize: textSize,
                      lineHeight: 1.1,
                      backgroundColor: variant === "cards" ? cardColor : undefined,
                      color: variant === "cards" ? cardTextColor : undefined,
                    }}
                  >
                    {/* Keyed by value: a new digit mounts and slides in. */}
                    {[...digits].map((digit, digitIndex) => (
                      <span
                        key={`${digitIndex}-${digit}`}
                        className="inline-block transition-[translate,opacity] duration-300 ease-out starting:-translate-y-2/3 starting:opacity-0 motion-reduce:transition-none"
                      >
                        {digit}
                      </span>
                    ))}
                  </span>
                  <span className="text-xs font-medium tracking-wide uppercase opacity-80">{part.label}</span>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
