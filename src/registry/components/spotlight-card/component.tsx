"use client";

import type {
  ComponentPropsWithoutRef,
  CSSProperties,
  PointerEvent,
} from "react";

export type SpotlightCardConfig = {
  heading: string;
  description: string;
  textAlign: "left" | "center";
  spotlightColor: string;
  spotlightOpacity: number;
  spotlightSize: number;
  backgroundColor: string;
  borderColor: string;
  headingColor: string;
  textColor: string;
  borderRadius: number;
  padding: number;
  maxWidth: number;
};

export const spotlightCardDefaults: SpotlightCardConfig = {
  // @pui-defaults-start
  heading: "Spotlight Card",
  description:
    "Move your pointer or drag a finger across the card to reveal a soft spotlight.",
  textAlign: "left",
  spotlightColor: "#8B5CF6",
  spotlightOpacity: 35,
  spotlightSize: 350,
  backgroundColor: "#0A0A0A",
  borderColor: "#262626",
  headingColor: "#FAFAFA",
  textColor: "#A3A3A3",
  borderRadius: 16,
  padding: 32,
  maxWidth: 380,
  // @pui-defaults-end
};

type SpotlightCardProps = Partial<SpotlightCardConfig> &
  ComponentPropsWithoutRef<"div">;

export function SpotlightCard({
  heading = spotlightCardDefaults.heading,
  description = spotlightCardDefaults.description,
  textAlign = spotlightCardDefaults.textAlign,
  spotlightColor = spotlightCardDefaults.spotlightColor,
  spotlightOpacity = spotlightCardDefaults.spotlightOpacity,
  spotlightSize = spotlightCardDefaults.spotlightSize,
  backgroundColor = spotlightCardDefaults.backgroundColor,
  borderColor = spotlightCardDefaults.borderColor,
  headingColor = spotlightCardDefaults.headingColor,
  textColor = spotlightCardDefaults.textColor,
  borderRadius = spotlightCardDefaults.borderRadius,
  padding = spotlightCardDefaults.padding,
  maxWidth = spotlightCardDefaults.maxWidth,
  className = "",
  children,
  style,
  onPointerMove,
  onPointerDown,
  onPointerUp,
  onPointerCancel,
  onPointerLeave,
  ...props
}: SpotlightCardProps) {
  // Write the pointer position to CSS variables instead of React state,
  // so moving the pointer never re-renders the card.
  function track(event: PointerEvent<HTMLDivElement>) {
    const rect = event.currentTarget.getBoundingClientRect();
    event.currentTarget.style.setProperty(
      "--spotlight-x",
      `${event.clientX - rect.left}px`,
    );
    event.currentTarget.style.setProperty(
      "--spotlight-y",
      `${event.clientY - rect.top}px`,
    );
  }

  // Touch: light up where the finger lands and follow it as it drags
  // (touch-action: pan-y gives horizontal drags to the card).
  function press(event: PointerEvent<HTMLDivElement>) {
    track(event);
    if (event.pointerType !== "mouse") event.currentTarget.dataset.touch = "";
    onPointerDown?.(event);
  }

  function release(event: PointerEvent<HTMLDivElement>) {
    delete event.currentTarget.dataset.touch;
  }

  return (
    <div
      {...props}
      onPointerMove={(event) => {
        track(event);
        onPointerMove?.(event);
      }}
      onPointerDown={press}
      onPointerUp={(event) => {
        release(event);
        onPointerUp?.(event);
      }}
      onPointerCancel={(event) => {
        release(event);
        onPointerCancel?.(event);
      }}
      onPointerLeave={(event) => {
        release(event);
        onPointerLeave?.(event);
      }}
      className={`group relative w-full touch-pan-y overflow-hidden border ${className}`}
      style={
        {
          "--spotlight-x": "50%",
          "--spotlight-y": "50%",
          backgroundColor,
          borderColor,
          borderRadius,
          padding,
          maxWidth,
          textAlign,
          ...style,
        } as CSSProperties
      }
    >
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 opacity-0 transition-opacity duration-300 group-focus-within:opacity-100 group-hover:opacity-100 group-data-[touch]:opacity-100 motion-reduce:transition-none"
        style={{
          background: `radial-gradient(${spotlightSize}px circle at var(--spotlight-x) var(--spotlight-y), color-mix(in srgb, ${spotlightColor} ${spotlightOpacity}%, transparent), transparent 70%)`,
        }}
      />

      <div className="relative space-y-2">
        <h3
          className="text-lg font-semibold tracking-tight"
          style={{ color: headingColor }}
        >
          {heading}
        </h3>

        <p className="text-sm leading-relaxed" style={{ color: textColor }}>
          {description}
        </p>

        {children}
      </div>
    </div>
  );
}
