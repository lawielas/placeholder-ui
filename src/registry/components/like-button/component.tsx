"use client";

import { useRef, useState, type ComponentPropsWithoutRef, type MouseEvent } from "react";

export type LikeButtonConfig = {
  label: string;
  count: number;
  showCount: boolean;
  burst: boolean;
  likedColor: string;
  backgroundColor: string;
  textColor: string;
  borderColor: string;
  borderRadius: number;
  fontSize: number;
};

export const likeButtonDefaults: LikeButtonConfig = {
  // @pui-defaults-start
  label: "Like",
  count: 128,
  showCount: true,
  burst: true,
  likedColor: "#E11D48",
  backgroundColor: "#FFFFFF",
  textColor: "#0C0A09",
  borderColor: "#D6D3D1",
  borderRadius: 999,
  fontSize: 15,
  // @pui-defaults-end
};

type LikeButtonProps = Partial<LikeButtonConfig> &
  Omit<ComponentPropsWithoutRef<"button">, "onChange"> & {
    /** Start liked. */
    defaultLiked?: boolean;
    onLikeChange?: (liked: boolean, count: number) => void;
  };

const HEART = "M12 20.5s-7.5-4.6-9.3-9.4C1.4 7.6 3.6 4 7.1 4c2 0 3.6 1.1 4.9 2.8C13.3 5.1 14.9 4 16.9 4c3.5 0 5.7 3.6 4.4 7.1-1.8 4.8-9.3 9.4-9.3 9.4z";

/**
 * A heart toggle with a count. Liking pops the heart and sends out a small
 * burst. It's a toggle button (aria-pressed) whose name includes the
 * count, e.g. "Like, 129". The pop and burst are skipped with reduced
 * motion.
 */
export function LikeButton({
  label = likeButtonDefaults.label,
  count = likeButtonDefaults.count,
  showCount = likeButtonDefaults.showCount,
  burst = likeButtonDefaults.burst,
  likedColor = likeButtonDefaults.likedColor,
  backgroundColor = likeButtonDefaults.backgroundColor,
  textColor = likeButtonDefaults.textColor,
  borderColor = likeButtonDefaults.borderColor,
  borderRadius = likeButtonDefaults.borderRadius,
  fontSize = likeButtonDefaults.fontSize,
  defaultLiked = false,
  onLikeChange,
  className = "",
  style,
  onClick,
  type = "button",
  ...props
}: LikeButtonProps) {
  const [liked, setLiked] = useState(defaultLiked);
  const heartRef = useRef<HTMLSpanElement>(null);
  const shown = count + (liked ? 1 : 0) - (defaultLiked ? 1 : 0);

  function celebrate() {
    const heart = heartRef.current;
    if (!heart || typeof heart.animate !== "function") return;
    if (window.matchMedia?.("(prefers-reduced-motion: reduce)").matches) return;

    heart.animate(
      [{ transform: "scale(1)" }, { transform: "scale(1.35)" }, { transform: "scale(0.92)" }, { transform: "scale(1)" }],
      { duration: 450, easing: "cubic-bezier(0.22, 1, 0.36, 1)" },
    );
    if (!burst) return;

    for (let index = 0; index < 8; index++) {
      const angle = (index / 8) * Math.PI * 2;
      const dot = document.createElement("span");
      dot.setAttribute("aria-hidden", "true");
      Object.assign(dot.style, {
        position: "absolute",
        left: "50%",
        top: "50%",
        width: index % 2 ? "4px" : "6px",
        height: index % 2 ? "4px" : "6px",
        margin: "-3px 0 0 -3px",
        borderRadius: "9999px",
        backgroundColor: likedColor,
        pointerEvents: "none",
      });
      heart.appendChild(dot);
      const distance = index % 2 ? 15 : 20;
      dot
        .animate(
          [
            { transform: "translate(0, 0) scale(1)", opacity: 1 },
            { transform: `translate(${Math.cos(angle) * distance}px, ${Math.sin(angle) * distance}px) scale(0)`, opacity: 0 },
          ],
          { duration: 600, easing: "cubic-bezier(0.22, 1, 0.36, 1)" },
        )
        .finished.then(() => dot.remove(), () => dot.remove());
    }
  }

  function toggle(event: MouseEvent<HTMLButtonElement>) {
    onClick?.(event);
    if (event.defaultPrevented) return;
    const next = !liked;
    setLiked(next);
    onLikeChange?.(next, count + (next ? 1 : 0) - (defaultLiked ? 1 : 0));
    if (next) celebrate();
  }

  return (
    <button
      {...props}
      type={type}
      aria-pressed={liked}
      aria-label={showCount ? `${label}, ${shown.toLocaleString("en-US")}` : undefined}
      onClick={toggle}
      className={`inline-flex cursor-pointer items-center gap-2 border px-4 py-2 font-semibold transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 ${className}`}
      style={{ backgroundColor, color: textColor, borderColor, borderRadius, fontSize, outlineColor: likedColor, ...style }}
    >
      <span ref={heartRef} aria-hidden="true" className="relative grid place-items-center">
        <svg
          viewBox="0 0 24 24"
          width="1.25em"
          height="1.25em"
          fill={liked ? likedColor : "none"}
          stroke={liked ? likedColor : "currentColor"}
          strokeWidth="2"
          strokeLinejoin="round"
          className="transition-[fill] duration-200 motion-reduce:transition-none"
        >
          <path d={HEART} />
        </svg>
      </span>
      {showCount ? (
        <span className="tabular-nums">{shown.toLocaleString("en-US")}</span>
      ) : (
        <span>{label}</span>
      )}
    </button>
  );
}
