"use client";

import { useRef, type ComponentPropsWithoutRef, type MouseEvent } from "react";

export type ConfettiButtonConfig = {
  label: string;
  backgroundColor: string;
  textColor: string;
  colorA: string;
  colorB: string;
  colorC: string;
  particleCount: number;
  spread: number;
  distance: number;
  duration: number;
  borderRadius: number;
  paddingX: number;
  paddingY: number;
  fontSize: number;
};

export const confettiButtonDefaults: ConfettiButtonConfig = {
  // @pui-defaults-start
  label: "Celebrate",
  backgroundColor: "#0C0A09",
  textColor: "#FFFFFF",
  colorA: "#F43F5E",
  colorB: "#FACC15",
  colorC: "#22D3EE",
  particleCount: 32,
  spread: 360,
  distance: 110,
  duration: 1100,
  borderRadius: 999,
  paddingX: 26,
  paddingY: 12,
  fontSize: 15,
  // @pui-defaults-end
};

type ConfettiButtonProps = Partial<ConfettiButtonConfig> & ComponentPropsWithoutRef<"button">;

/** Bursts confetti from the button on click. Decorative, and off with reduced motion. */
export function ConfettiButton({
  label = confettiButtonDefaults.label,
  backgroundColor = confettiButtonDefaults.backgroundColor,
  textColor = confettiButtonDefaults.textColor,
  colorA = confettiButtonDefaults.colorA,
  colorB = confettiButtonDefaults.colorB,
  colorC = confettiButtonDefaults.colorC,
  particleCount = confettiButtonDefaults.particleCount,
  spread = confettiButtonDefaults.spread,
  distance = confettiButtonDefaults.distance,
  duration = confettiButtonDefaults.duration,
  borderRadius = confettiButtonDefaults.borderRadius,
  paddingX = confettiButtonDefaults.paddingX,
  paddingY = confettiButtonDefaults.paddingY,
  fontSize = confettiButtonDefaults.fontSize,
  className = "",
  children,
  style,
  onClick,
  type = "button",
  ...props
}: ConfettiButtonProps) {
  const burstRef = useRef<HTMLSpanElement>(null);

  function burst(event: MouseEvent<HTMLButtonElement>) {
    onClick?.(event);
    const layer = burstRef.current;
    if (!layer || window.matchMedia?.("(prefers-reduced-motion: reduce)").matches) return;

    const colors = [colorA, colorB, colorC];
    // Aim upward and fan out by `spread` degrees.
    const start = -90 - spread / 2;
    for (let i = 0; i < particleCount; i++) {
      const piece = document.createElement("span");
      const angle = ((start + (spread * i) / Math.max(1, particleCount - 1)) * Math.PI) / 180;
      const reach = distance * (0.55 + Math.random() * 0.6);
      const dx = Math.cos(angle) * reach;
      const dy = Math.sin(angle) * reach;
      const size = 5 + Math.random() * 5;
      Object.assign(piece.style, {
        position: "absolute",
        left: "50%",
        top: "50%",
        width: `${size}px`,
        height: `${size * (Math.random() > 0.5 ? 1 : 0.45)}px`,
        borderRadius: Math.random() > 0.6 ? "9999px" : "2px",
        backgroundColor: colors[i % colors.length],
        pointerEvents: "none",
      });
      layer.appendChild(piece);

      if (typeof piece.animate !== "function") {
        piece.remove();
        continue;
      }
      const spin = Math.random() * 720 - 360;
      const animation = piece.animate(
        [
          { transform: "translate(-50%, -50%) rotate(0deg)", opacity: 1 },
          { transform: `translate(calc(-50% + ${dx}px), calc(-50% + ${dy}px)) rotate(${spin / 2}deg)`, opacity: 1, offset: 0.55 },
          { transform: `translate(calc(-50% + ${dx * 1.15}px), calc(-50% + ${dy + distance * 0.6}px)) rotate(${spin}deg)`, opacity: 0 },
        ],
        { duration: duration * (0.8 + Math.random() * 0.4), easing: "cubic-bezier(0.15, 0.7, 0.35, 1)" },
      );
      animation.onfinish = () => piece.remove();
    }
  }

  return (
    <span className={`relative inline-flex ${className}`}>
      <span ref={burstRef} aria-hidden="true" className="pointer-events-none absolute inset-0 z-10 overflow-visible" />
      <button
        {...props}
        type={type}
        onClick={burst}
        className="inline-flex cursor-pointer items-center justify-center font-semibold transition-transform active:scale-95 focus-visible:outline-2 focus-visible:outline-offset-4 disabled:cursor-not-allowed disabled:opacity-50 motion-reduce:transition-none"
        style={{
          backgroundColor,
          color: textColor,
          borderRadius,
          padding: `${paddingY}px ${paddingX}px`,
          fontSize,
          outlineColor: backgroundColor,
          ...style,
        }}
      >
        {children ?? (label.trim() || "Button")}
      </button>
    </span>
  );
}
