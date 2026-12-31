"use client";

import { useRef, useState, type CSSProperties, type HTMLAttributes } from "react";

export type FlipCardConfig = {
  frontEyebrow: string;
  frontTitle: string;
  frontText: string;
  backTitle: string;
  backText: string;
  flipLabel: string;
  backLabel: string;
  trigger: "click" | "hover";
  axis: "y" | "x";
  duration: number;
  width: number;
  minHeight: number;
  frontColor: string;
  frontTextColor: string;
  backColor: string;
  backTextColor: string;
  borderRadius: number;
};

export const flipCardDefaults: FlipCardConfig = {
  // @pui-defaults-start
  frontEyebrow: "Pro plan",
  frontTitle: "$24 / month",
  frontText: "Everything you need to ship a polished product.",
  backTitle: "What's included",
  backText: "Unlimited projects, team sharing, priority support and every new component as it lands.",
  flipLabel: "See what's included",
  backLabel: "Back to price",
  trigger: "click",
  axis: "y",
  duration: 700,
  width: 320,
  minHeight: 220,
  frontColor: "#4C1D95",
  frontTextColor: "#FFFFFF",
  backColor: "#FFFFFF",
  backTextColor: "#1C1917",
  borderRadius: 20,
  // @pui-defaults-end
};

type FlipCardProps = Partial<FlipCardConfig> & HTMLAttributes<HTMLDivElement>;

/**
 * A card that flips in 3D to show its back. Each face has its own button;
 * the face turned away is inert (not focusable, not read), and focus moves
 * to the button on the face that turns into view. With reduced motion it
 * switches without rotating.
 */
export function FlipCard({
  frontEyebrow = flipCardDefaults.frontEyebrow,
  frontTitle = flipCardDefaults.frontTitle,
  frontText = flipCardDefaults.frontText,
  backTitle = flipCardDefaults.backTitle,
  backText = flipCardDefaults.backText,
  flipLabel = flipCardDefaults.flipLabel,
  backLabel = flipCardDefaults.backLabel,
  trigger = flipCardDefaults.trigger,
  axis = flipCardDefaults.axis,
  duration = flipCardDefaults.duration,
  width = flipCardDefaults.width,
  minHeight = flipCardDefaults.minHeight,
  frontColor = flipCardDefaults.frontColor,
  frontTextColor = flipCardDefaults.frontTextColor,
  backColor = flipCardDefaults.backColor,
  backTextColor = flipCardDefaults.backTextColor,
  borderRadius = flipCardDefaults.borderRadius,
  className = "",
  style,
  onPointerEnter,
  onPointerLeave,
  ...props
}: FlipCardProps) {
  const [flipped, setFlipped] = useState(false);
  const frontButton = useRef<HTMLButtonElement>(null);
  const backButton = useRef<HTMLButtonElement>(null);
  const rotate = axis === "y" ? "rotateY" : "rotateX";

  function flip(next: boolean, moveFocus: boolean) {
    setFlipped(next);
    // Wait a frame so the face being revealed is no longer inert.
    if (moveFocus) requestAnimationFrame(() => (next ? backButton : frontButton).current?.focus());
  }

  const face: CSSProperties = {
    borderRadius,
    minHeight,
    backfaceVisibility: "hidden",
    WebkitBackfaceVisibility: "hidden",
  };
  const button =
    "mt-auto inline-flex cursor-pointer items-center gap-1.5 self-start rounded-full border px-3.5 py-1.5 text-sm font-semibold transition-colors hover:bg-current/10 focus-visible:outline-2 focus-visible:outline-offset-2";

  return (
    <div
      {...props}
      className={`max-w-full [perspective:1200px] ${className}`}
      style={{ width, ...style }}
      onPointerEnter={(event) => {
        onPointerEnter?.(event);
        if (trigger === "hover" && event.pointerType === "mouse") flip(true, false);
      }}
      onPointerLeave={(event) => {
        onPointerLeave?.(event);
        if (trigger === "hover" && event.pointerType === "mouse") flip(false, false);
      }}
    >
      <div
        data-flipped={flipped || undefined}
        className="grid grid-cols-1 transition-transform ease-[cubic-bezier(0.22,1,0.36,1)] [transform-style:preserve-3d] motion-reduce:transition-none"
        style={{ transitionDuration: `${duration}ms`, transform: `${rotate}(${flipped ? 180 : 0}deg)` }}
      >
        <section
          aria-label={frontTitle}
          inert={flipped}
          className="flex flex-col gap-2 p-6 shadow-xl [grid-area:1/1]"
          style={{ ...face, backgroundColor: frontColor, color: frontTextColor }}
        >
          {frontEyebrow && <p className="text-xs font-semibold tracking-widest uppercase opacity-90">{frontEyebrow}</p>}
          <h3 className="text-3xl font-semibold tracking-tight [overflow-wrap:anywhere]">{frontTitle}</h3>
          {frontText && <p className="leading-relaxed">{frontText}</p>}
          <button ref={frontButton} type="button" onClick={() => flip(true, true)} className={button} style={{ outlineColor: frontTextColor }}>
            {flipLabel}
            <svg viewBox="0 0 24 24" width="14" height="14" aria-hidden="true" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
              <path d="M5 12h14m-5-5 5 5-5 5" />
            </svg>
          </button>
        </section>

        <section
          aria-label={backTitle}
          inert={!flipped}
          className="flex flex-col gap-2 border border-black/10 p-6 shadow-xl [grid-area:1/1]"
          style={{ ...face, backgroundColor: backColor, color: backTextColor, transform: `${rotate}(180deg)` }}
        >
          <h3 className="text-xl font-semibold tracking-tight [overflow-wrap:anywhere]">{backTitle}</h3>
          {backText && <p className="leading-relaxed">{backText}</p>}
          <button ref={backButton} type="button" onClick={() => flip(false, true)} className={button} style={{ outlineColor: backTextColor }}>
            <svg viewBox="0 0 24 24" width="14" height="14" aria-hidden="true" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
              <path d="M19 12H5m5-5-5 5 5 5" />
            </svg>
            {backLabel}
          </button>
        </section>
      </div>
    </div>
  );
}
