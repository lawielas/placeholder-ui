import type { ComponentPropsWithoutRef } from "react";

export type DotBackgroundConfig = {
  heading: string;
  dotColor: string;
  backgroundColor: string;
  headingColor: string;
  dotSize: number;
  spacing: number;
  fade: boolean;
  fadeSize: number;
  height: number;
  borderRadius: number;
};

export const dotBackgroundDefaults: DotBackgroundConfig = {
  // @pui-defaults-start
  heading: "Dot Background",
  dotColor: "#A8A29E",
  backgroundColor: "#FAFAF9",
  headingColor: "#0C0A09",
  dotSize: 1,
  spacing: 20,
  fade: true,
  fadeSize: 55,
  height: 320,
  borderRadius: 16,
  // @pui-defaults-end
};

type DotBackgroundProps = Partial<DotBackgroundConfig> &
  ComponentPropsWithoutRef<"div">;

/** A decorative dot grid. Pass children to place your own content on top. */
export function DotBackground({
  heading = dotBackgroundDefaults.heading,
  dotColor = dotBackgroundDefaults.dotColor,
  backgroundColor = dotBackgroundDefaults.backgroundColor,
  headingColor = dotBackgroundDefaults.headingColor,
  dotSize = dotBackgroundDefaults.dotSize,
  spacing = dotBackgroundDefaults.spacing,
  fade = dotBackgroundDefaults.fade,
  fadeSize = dotBackgroundDefaults.fadeSize,
  height = dotBackgroundDefaults.height,
  borderRadius = dotBackgroundDefaults.borderRadius,
  className = "",
  children,
  style,
  ...props
}: DotBackgroundProps) {
  const mask = fade
    ? `radial-gradient(ellipse at center, black ${fadeSize}%, transparent 100%)`
    : undefined;

  return (
    <div
      {...props}
      className={`relative flex w-full items-center justify-center overflow-hidden ${className}`}
      style={{ minHeight: height, backgroundColor, borderRadius, ...style }}
    >
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0"
        style={{
          backgroundImage: `radial-gradient(${dotColor} ${dotSize}px, transparent ${dotSize}px)`,
          backgroundSize: `${spacing}px ${spacing}px`,
          backgroundPosition: "center",
          maskImage: mask,
          WebkitMaskImage: mask,
        }}
      />
      <div className="relative px-6 text-center">
        {children ?? (
          <p className="text-3xl font-semibold tracking-tight" style={{ color: headingColor }}>
            {heading}
          </p>
        )}
      </div>
    </div>
  );
}
