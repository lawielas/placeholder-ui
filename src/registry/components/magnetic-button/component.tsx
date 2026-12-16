"use client";

import {
  useRef,
  type ComponentPropsWithoutRef,
  type PointerEvent,
} from "react";

export type MagneticButtonConfig = {
  label: string;
  backgroundColor: string;
  textColor: string;
  strength: number;
  textParallax: boolean;
  borderRadius: number;
  paddingX: number;
  paddingY: number;
  fontSize: number;
};

export const magneticButtonDefaults: MagneticButtonConfig = {
  // @pui-defaults-start
  label: "Hover me",
  backgroundColor: "#0C0A09",
  textColor: "#FFFFFF",
  strength: 35,
  textParallax: true,
  borderRadius: 40,
  paddingX: 32,
  paddingY: 16,
  fontSize: 16,
  // @pui-defaults-end
};

type MagneticButtonProps = Partial<MagneticButtonConfig> &
  ComponentPropsWithoutRef<"button">;

const reducedMotion = () =>
  typeof window !== "undefined" &&
  window.matchMedia?.("(prefers-reduced-motion: reduce)").matches;

/** A button that leans toward the pointer and springs back when it leaves. */
export function MagneticButton({
  label = magneticButtonDefaults.label,
  backgroundColor = magneticButtonDefaults.backgroundColor,
  textColor = magneticButtonDefaults.textColor,
  strength = magneticButtonDefaults.strength,
  textParallax = magneticButtonDefaults.textParallax,
  borderRadius = magneticButtonDefaults.borderRadius,
  paddingX = magneticButtonDefaults.paddingX,
  paddingY = magneticButtonDefaults.paddingY,
  fontSize = magneticButtonDefaults.fontSize,
  className = "",
  children,
  style,
  type = "button",
  onPointerMove,
  onPointerLeave,
  onPointerDown,
  onPointerUp,
  onPointerCancel,
  ...props
}: MagneticButtonProps) {
  const textRef = useRef<HTMLSpanElement>(null);

  // Styles are written directly, so following the pointer never re-renders.
  function move(event: PointerEvent<HTMLButtonElement>) {
    onPointerMove?.(event);
    if (reducedMotion()) return;
    const button = event.currentTarget;
    const rect = button.getBoundingClientRect();
    const x = (event.clientX - rect.left - rect.width / 2) * (strength / 100);
    const y = (event.clientY - rect.top - rect.height / 2) * (strength / 100);
    button.style.transition = "transform 120ms ease-out";
    button.style.transform = `translate(${x}px, ${y}px)`;
    if (textRef.current && textParallax) {
      textRef.current.style.transform = `translate(${x * 0.4}px, ${y * 0.4}px)`;
    }
  }

  function leave(event: PointerEvent<HTMLButtonElement>) {
    onPointerLeave?.(event);
    const button = event.currentTarget;
    button.style.transition =
      "transform 500ms cubic-bezier(0.34, 1.56, 0.64, 1)";
    button.style.transform = "";
    if (textRef.current) textRef.current.style.transform = "";
  }

  return (
    <button
      {...props}
      type={type}
      onPointerMove={move}
      onPointerLeave={leave}
      // Touch: lean toward the finger while pressed, spring back on release.
      onPointerDown={(event) => {
        move(event);
        onPointerDown?.(event);
      }}
      onPointerUp={(event) => {
        if (event.pointerType !== "mouse") leave(event);
        onPointerUp?.(event);
      }}
      onPointerCancel={(event) => {
        leave(event);
        onPointerCancel?.(event);
      }}
      className={`inline-flex cursor-pointer touch-pan-y items-center justify-center font-semibold will-change-transform focus-visible:outline-2 focus-visible:outline-offset-4 disabled:cursor-not-allowed disabled:opacity-50 ${className}`}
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
      <span
        ref={textRef}
        className="inline-block transition-transform duration-150 ease-out motion-reduce:transition-none"
      >
        {children ?? (label.trim() || "Button")}
      </span>
    </button>
  );
}
