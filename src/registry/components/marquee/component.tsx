"use client";

import {
  useEffect,
  useRef,
  useState,
  type ComponentPropsWithoutRef,
  type CSSProperties,
  type ReactNode,
} from "react";

export type MarqueeConfig = {
  items: string;
  separator: "dot" | "star" | "slash" | "none";
  direction: "left" | "right";
  speed: number;
  pauseOnHover: boolean;
  showPauseButton: boolean;
  fadeEdges: boolean;
  textColor: string;
  separatorColor: string;
  fontSize: number;
  gap: number;
};

export const marqueeDefaults: MarqueeConfig = {
  // @pui-defaults-start
  items: "React, TypeScript, Tailwind CSS, Next.js, Vite, Accessibility, Open source",
  separator: "star",
  direction: "left",
  speed: 60,
  pauseOnHover: true,
  showPauseButton: true,
  fadeEdges: true,
  textColor: "#0C0A09",
  separatorColor: "#7C3AED",
  fontSize: 32,
  gap: 32,
  // @pui-defaults-end
};

export type MarqueeProps = Partial<MarqueeConfig> &
  ComponentPropsWithoutRef<"div"> & {
    /** Real content for your app (logos, links…). Falls back to `items`. */
    itemNodes?: ReactNode[];
  };

const SEPARATORS = { dot: "•", star: "✦", slash: "/", none: "" };

/**
 * An endless scrolling strip. Moving content needs a way to stop it
 * (WCAG 2.2.2), so there's a pause button, and it stays still with reduced
 * motion. The duplicate copy is hidden from screen readers.
 */
export function Marquee({
  items = marqueeDefaults.items,
  separator = marqueeDefaults.separator,
  direction = marqueeDefaults.direction,
  speed = marqueeDefaults.speed,
  pauseOnHover = marqueeDefaults.pauseOnHover,
  showPauseButton = marqueeDefaults.showPauseButton,
  fadeEdges = marqueeDefaults.fadeEdges,
  textColor = marqueeDefaults.textColor,
  separatorColor = marqueeDefaults.separatorColor,
  fontSize = marqueeDefaults.fontSize,
  gap = marqueeDefaults.gap,
  itemNodes,
  className = "",
  style,
  ...props
}: MarqueeProps) {
  const trackRef = useRef<HTMLDivElement>(null);
  const animationRef = useRef<Animation | null>(null);
  const [paused, setPaused] = useState(false);
  // Lets a re-created animation start paused if the user paused it.
  const pausedRef = useRef(false);

  const nodes =
    itemNodes ??
    items
      .split(",")
      .map((item) => item.trim())
      .filter(Boolean);

  useEffect(() => {
    const track = trackRef.current;
    if (!track || typeof track.animate !== "function") return;
    if (window.matchMedia?.("(prefers-reduced-motion: reduce)").matches) return;

    // Move by exactly one copy's width so the loop is seamless.
    const distance = track.scrollWidth / 2;
    const frames =
      direction === "left"
        ? [{ transform: "translateX(0)" }, { transform: `translateX(-${distance}px)` }]
        : [{ transform: `translateX(-${distance}px)` }, { transform: "translateX(0)" }];
    const animation = track.animate(frames, {
      duration: (distance / speed) * 1000,
      iterations: Infinity,
    });
    if (pausedRef.current) animation.pause();
    animationRef.current = animation;
    return () => animation.cancel();
  }, [items, itemNodes, direction, speed, fontSize, gap, separator]);

  useEffect(() => {
    pausedRef.current = paused;
    if (paused) animationRef.current?.pause();
    else animationRef.current?.play();
  }, [paused]);

  const hover = (pause: boolean) => {
    if (!pauseOnHover || paused) return;
    if (pause) animationRef.current?.pause();
    else animationRef.current?.play();
  };

  const mask = fadeEdges
    ? "linear-gradient(to right, transparent, black 10%, black 90%, transparent)"
    : undefined;

  const copy = (hidden: boolean) => (
    <ul
      aria-hidden={hidden || undefined}
      className="flex shrink-0 items-center"
      style={{ gap, paddingRight: gap }}
    >
      {nodes.map((node, index) => (
        <li key={index} className="flex shrink-0 items-center whitespace-nowrap" style={{ gap }}>
          <span>{node}</span>
          {separator !== "none" && (
            <span aria-hidden="true" style={{ color: separatorColor }}>
              {SEPARATORS[separator]}
            </span>
          )}
        </li>
      ))}
    </ul>
  );

  return (
    <div
      {...props}
      className={`flex w-full items-center gap-3 ${className}`}
      style={{ color: textColor, fontSize, ...style } as CSSProperties}
    >
      <div
        className="min-w-0 flex-1 overflow-hidden font-semibold tracking-tight"
        style={{ maskImage: mask, WebkitMaskImage: mask }}
        onPointerEnter={() => hover(true)}
        onPointerLeave={() => hover(false)}
      >
        <div ref={trackRef} className="flex w-max">
          {copy(false)}
          {copy(true)}
        </div>
      </div>

      {showPauseButton && (
        <button
          type="button"
          onClick={() => setPaused((value) => !value)}
          aria-label={paused ? "Play scrolling text" : "Pause scrolling text"}
          aria-pressed={paused}
          className="grid size-8 shrink-0 cursor-pointer place-items-center rounded-full border bg-white/80 text-xs backdrop-blur transition-opacity hover:bg-white focus-visible:outline-2 focus-visible:outline-offset-2"
          style={{ color: "#0C0A09", borderColor: "rgb(0 0 0 / 0.1)", outlineColor: separatorColor }}
        >
          <svg viewBox="0 0 16 16" width="12" height="12" aria-hidden="true" fill="currentColor">
            {paused ? <path d="M4 2.5v11l9-5.5z" /> : <path d="M4 2h3v12H4zM9 2h3v12H9z" />}
          </svg>
        </button>
      )}
    </div>
  );
}
