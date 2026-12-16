"use client";

import {
  useRef,
  type ComponentPropsWithoutRef,
  type CSSProperties,
  type PointerEvent,
} from "react";

export type TiltCardConfig = {
  eyebrow: string;
  heading: string;
  text: string;
  backgroundColor: string;
  textColor: string;
  mutedColor: string;
  accentColor: string;
  maxTilt: number;
  perspective: number;
  hoverScale: number;
  glare: boolean;
  glareOpacity: number;
  borderRadius: number;
  width: number;
};

export const tiltCardDefaults: TiltCardConfig = {
  // @pui-defaults-start
  eyebrow: "Interactive",
  heading: "Tilt Card",
  text: "Move your pointer over the card. It tilts in 3D and catches the light.",
  backgroundColor: "#18181B",
  textColor: "#FAFAFA",
  mutedColor: "#A1A1AA",
  accentColor: "#8B5CF6",
  maxTilt: 12,
  perspective: 1000,
  hoverScale: 103,
  glare: true,
  glareOpacity: 30,
  borderRadius: 20,
  width: 340,
  // @pui-defaults-end
};

type TiltCardProps = Partial<TiltCardConfig> & ComponentPropsWithoutRef<"div">;

const reducedMotion = () =>
  typeof window !== "undefined" &&
  window.matchMedia?.("(prefers-reduced-motion: reduce)").matches;

/** A card that tilts in 3D toward the pointer, with a moving glare. */
export function TiltCard({
  eyebrow = tiltCardDefaults.eyebrow,
  heading = tiltCardDefaults.heading,
  text = tiltCardDefaults.text,
  backgroundColor = tiltCardDefaults.backgroundColor,
  textColor = tiltCardDefaults.textColor,
  mutedColor = tiltCardDefaults.mutedColor,
  accentColor = tiltCardDefaults.accentColor,
  maxTilt = tiltCardDefaults.maxTilt,
  perspective = tiltCardDefaults.perspective,
  hoverScale = tiltCardDefaults.hoverScale,
  glare = tiltCardDefaults.glare,
  glareOpacity = tiltCardDefaults.glareOpacity,
  borderRadius = tiltCardDefaults.borderRadius,
  width = tiltCardDefaults.width,
  className = "",
  children,
  style,
  onPointerMove,
  onPointerLeave,
  onPointerDown,
  onPointerUp,
  onPointerCancel,
  ...props
}: TiltCardProps) {
  const cardRef = useRef<HTMLDivElement>(null);

  function move(event: PointerEvent<HTMLDivElement>) {
    onPointerMove?.(event);
    const card = cardRef.current;
    if (!card || reducedMotion()) return;
    const rect = event.currentTarget.getBoundingClientRect();
    const px = (event.clientX - rect.left) / rect.width;
    const py = (event.clientY - rect.top) / rect.height;
    const rotateY = (px - 0.5) * 2 * maxTilt;
    const rotateX = (0.5 - py) * 2 * maxTilt;
    card.style.transition = "transform 80ms ease-out";
    card.style.transform = `rotateX(${rotateX}deg) rotateY(${rotateY}deg) scale(${hoverScale / 100})`;
    card.style.setProperty("--glare-x", `${px * 100}%`);
    card.style.setProperty("--glare-y", `${py * 100}%`);
    card.style.setProperty("--glare-opacity", String(glareOpacity / 100));
  }

  function leave(event: PointerEvent<HTMLDivElement>) {
    onPointerLeave?.(event);
    const card = cardRef.current;
    if (!card) return;
    card.style.transition = "transform 600ms cubic-bezier(0.22, 1, 0.36, 1)";
    card.style.transform = "";
    card.style.setProperty("--glare-opacity", "0");
  }

  return (
    <div
      {...props}
      onPointerMove={move}
      onPointerLeave={leave}
      // Touch: tilt toward the finger while it's down, settle on release.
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
      className={`w-full touch-pan-y ${className}`}
      style={{ maxWidth: width, perspective, ...style }}
    >
      <div
        ref={cardRef}
        className="relative overflow-hidden p-7 shadow-xl will-change-transform"
        style={
          {
            backgroundColor,
            borderRadius,
            transformStyle: "preserve-3d",
            "--glare-x": "50%",
            "--glare-y": "50%",
            "--glare-opacity": "0",
          } as CSSProperties
        }
      >
        <span
          aria-hidden="true"
          className="absolute inset-x-0 top-0 h-1"
          style={{
            background: `linear-gradient(90deg, ${accentColor}, transparent)`,
          }}
        />
        <div className="space-y-2" style={{ transform: "translateZ(40px)" }}>
          {eyebrow && (
            <p
              className="text-xs font-semibold tracking-widest uppercase"
              style={{ color: mutedColor }}
            >
              {eyebrow}
            </p>
          )}
          <h3
            className="text-2xl font-semibold tracking-tight"
            style={{ color: textColor }}
          >
            {heading}
          </h3>
          <p className="text-sm leading-relaxed" style={{ color: mutedColor }}>
            {text}
          </p>
          {children}
        </div>
        {glare && (
          <span
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 transition-opacity duration-300"
            style={{
              opacity: "var(--glare-opacity)",
              background:
                "radial-gradient(circle at var(--glare-x) var(--glare-y), rgb(255 255 255 / 0.55), transparent 55%)",
              mixBlendMode: "overlay",
            }}
          />
        )}
      </div>
    </div>
  );
}
