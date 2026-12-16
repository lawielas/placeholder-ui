"use client";

import type { ComponentPropsWithoutRef, MouseEvent } from "react";

export type RippleButtonConfig = {
  label: string;
  backgroundColor: string;
  textColor: string;
  rippleColor: string;
  rippleOpacity: number;
  duration: number;
  borderRadius: number;
  paddingX: number;
  paddingY: number;
  fontSize: number;
};

export const rippleButtonDefaults: RippleButtonConfig = {
  // @pui-defaults-start
  label: "Click me",
  backgroundColor: "#4F46E5",
  textColor: "#FFFFFF",
  rippleColor: "#FFFFFF",
  rippleOpacity: 35,
  duration: 650,
  borderRadius: 10,
  paddingX: 24,
  paddingY: 12,
  fontSize: 15,
  // @pui-defaults-end
};

type RippleButtonProps = Partial<RippleButtonConfig> & ComponentPropsWithoutRef<"button">;

/**
 * An ink ripple spreads from where you click (or from the center when
 * activated with the keyboard). Uses the Web Animations API.
 */
export function RippleButton({
  label = rippleButtonDefaults.label,
  backgroundColor = rippleButtonDefaults.backgroundColor,
  textColor = rippleButtonDefaults.textColor,
  rippleColor = rippleButtonDefaults.rippleColor,
  rippleOpacity = rippleButtonDefaults.rippleOpacity,
  duration = rippleButtonDefaults.duration,
  borderRadius = rippleButtonDefaults.borderRadius,
  paddingX = rippleButtonDefaults.paddingX,
  paddingY = rippleButtonDefaults.paddingY,
  fontSize = rippleButtonDefaults.fontSize,
  className = "",
  children,
  style,
  onClick,
  type = "button",
  ...props
}: RippleButtonProps) {
  function ripple(event: MouseEvent<HTMLButtonElement>) {
    onClick?.(event);
    const button = event.currentTarget;
    if (window.matchMedia?.("(prefers-reduced-motion: reduce)").matches) return;

    const rect = button.getBoundingClientRect();
    const size = Math.max(rect.width, rect.height) * 2.2;
    // Keyboard clicks have no pointer position (detail === 0): use the center.
    const x = event.detail === 0 ? rect.width / 2 : event.clientX - rect.left;
    const y = event.detail === 0 ? rect.height / 2 : event.clientY - rect.top;

    const wave = document.createElement("span");
    wave.setAttribute("aria-hidden", "true");
    Object.assign(wave.style, {
      position: "absolute",
      left: `${x - size / 2}px`,
      top: `${y - size / 2}px`,
      width: `${size}px`,
      height: `${size}px`,
      borderRadius: "9999px",
      backgroundColor: rippleColor,
      pointerEvents: "none",
    });
    button.appendChild(wave);

    if (typeof wave.animate !== "function") return wave.remove();
    const animation = wave.animate(
      [
        { transform: "scale(0)", opacity: rippleOpacity / 100 },
        { transform: "scale(1)", opacity: 0 },
      ],
      { duration, easing: "cubic-bezier(0.2, 0.6, 0.35, 1)" },
    );
    animation.onfinish = () => wave.remove();
  }

  return (
    <button
      {...props}
      type={type}
      onClick={ripple}
      className={`relative inline-flex cursor-pointer items-center justify-center overflow-hidden font-semibold transition-shadow hover:shadow-lg focus-visible:outline-2 focus-visible:outline-offset-4 disabled:cursor-not-allowed disabled:opacity-50 ${className}`}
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
      <span className="relative">{children ?? (label.trim() || "Button")}</span>
    </button>
  );
}
