"use client";

import type {
  ComponentPropsWithoutRef,
  CSSProperties,
  PointerEvent,
} from "react";

export type SpotlightBackgroundConfig = {
  heading: string;
  subheading: string;
  baseColor: string;
  headingColor: string;
  spotlightColor: string;
  spotlightSize: number;
  intensity: number;
  followPointer: boolean;
  gridOverlay: boolean;
  height: number;
  borderRadius: number;
};

export const spotlightBackgroundDefaults: SpotlightBackgroundConfig = {
  // @pui-defaults-start
  heading: "Spotlight",
  subheading: "A soft light follows your pointer across the section.",
  baseColor: "#09090B",
  headingColor: "#FAFAFA",
  spotlightColor: "#A78BFA",
  spotlightSize: 520,
  intensity: 45,
  followPointer: true,
  gridOverlay: true,
  height: 380,
  borderRadius: 20,
  // @pui-defaults-end
};

type SpotlightBackgroundProps = Partial<SpotlightBackgroundConfig> &
  ComponentPropsWithoutRef<"div">;

/**
 * A large light that follows the pointer (or rests at the top as a beam).
 * The position is written to CSS variables, so moving never re-renders.
 */
export function SpotlightBackground({
  heading = spotlightBackgroundDefaults.heading,
  subheading = spotlightBackgroundDefaults.subheading,
  baseColor = spotlightBackgroundDefaults.baseColor,
  headingColor = spotlightBackgroundDefaults.headingColor,
  spotlightColor = spotlightBackgroundDefaults.spotlightColor,
  spotlightSize = spotlightBackgroundDefaults.spotlightSize,
  intensity = spotlightBackgroundDefaults.intensity,
  followPointer = spotlightBackgroundDefaults.followPointer,
  gridOverlay = spotlightBackgroundDefaults.gridOverlay,
  height = spotlightBackgroundDefaults.height,
  borderRadius = spotlightBackgroundDefaults.borderRadius,
  className = "",
  children,
  style,
  onPointerMove,
  onPointerLeave,
  onPointerDown,
  onPointerUp,
  onPointerCancel,
  ...props
}: SpotlightBackgroundProps) {
  function move(event: PointerEvent<HTMLDivElement>) {
    onPointerMove?.(event);
    if (!followPointer) return;
    const rect = event.currentTarget.getBoundingClientRect();
    event.currentTarget.style.setProperty(
      "--spot-x",
      `${event.clientX - rect.left}px`,
    );
    event.currentTarget.style.setProperty(
      "--spot-y",
      `${event.clientY - rect.top}px`,
    );
  }

  function leave(event: PointerEvent<HTMLDivElement>) {
    onPointerLeave?.(event);
    event.currentTarget.style.setProperty("--spot-x", "50%");
    event.currentTarget.style.setProperty("--spot-y", "0%");
  }

  return (
    <div
      {...props}
      onPointerMove={move}
      onPointerLeave={leave}
      // Touch: the light jumps to the finger, follows a drag, and returns on release.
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
      className={`relative isolate flex w-full touch-pan-y items-center justify-center overflow-hidden ${className}`}
      style={
        {
          "--spot-x": "50%",
          "--spot-y": "0%",
          minHeight: height,
          backgroundColor: baseColor,
          borderRadius,
          ...style,
        } as CSSProperties
      }
    >
      {gridOverlay && (
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 -z-20 opacity-[0.07]"
          style={{
            backgroundImage: `linear-gradient(to right, ${headingColor} 1px, transparent 1px), linear-gradient(to bottom, ${headingColor} 1px, transparent 1px)`,
            backgroundSize: "44px 44px",
            maskImage:
              "radial-gradient(ellipse at center, black 40%, transparent 80%)",
            WebkitMaskImage:
              "radial-gradient(ellipse at center, black 40%, transparent 80%)",
          }}
        />
      )}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 -z-10 transition-[background] duration-300 motion-reduce:transition-none"
        style={{
          background: `radial-gradient(${spotlightSize}px circle at var(--spot-x) var(--spot-y), color-mix(in srgb, ${spotlightColor} ${intensity}%, transparent), transparent 70%)`,
        }}
      />

      <div className="px-6 text-center" style={{ color: headingColor }}>
        {children ?? (
          <>
            <p className="text-4xl font-semibold tracking-tight">{heading}</p>
            {subheading && (
              <p className="mt-2 text-sm opacity-75">{subheading}</p>
            )}
          </>
        )}
      </div>
    </div>
  );
}
