import type { ComponentPropsWithoutRef } from "react";

export type GrainGradientConfig = {
  heading: string;
  subheading: string;
  colorFrom: string;
  colorVia: string;
  colorTo: string;
  type: "linear" | "radial";
  angle: number;
  grain: number;
  grainSize: "fine" | "medium" | "coarse";
  headingColor: string;
  height: number;
  borderRadius: number;
};

export const grainGradientDefaults: GrainGradientConfig = {
  // @pui-defaults-start
  heading: "Grain Gradient",
  subheading: "A warm gradient with a tactile film-grain texture.",
  colorFrom: "#EA580C",
  colorVia: "#DB2777",
  colorTo: "#6D28D9",
  type: "linear",
  angle: 135,
  grain: 60,
  grainSize: "medium",
  headingColor: "#FFFFFF",
  height: 360,
  borderRadius: 20,
  // @pui-defaults-end
};

type GrainGradientProps = Partial<GrainGradientConfig> & ComponentPropsWithoutRef<"div">;

const FREQUENCY = { fine: 0.95, medium: 0.7, coarse: 0.45 };

function noise(frequency: number) {
  const svg = `<svg xmlns='http://www.w3.org/2000/svg' width='240' height='240'><filter id='n'><feTurbulence type='fractalNoise' baseFrequency='${frequency}' numOctaves='3' stitchTiles='stitch'/><feColorMatrix type='saturate' values='0'/></filter><rect width='100%' height='100%' filter='url(#n)'/></svg>`;
  return `url("data:image/svg+xml,${encodeURIComponent(svg)}")`;
}

/** A gradient with an SVG film-grain overlay. No JavaScript, no images. */
export function GrainGradient({
  heading = grainGradientDefaults.heading,
  subheading = grainGradientDefaults.subheading,
  colorFrom = grainGradientDefaults.colorFrom,
  colorVia = grainGradientDefaults.colorVia,
  colorTo = grainGradientDefaults.colorTo,
  type = grainGradientDefaults.type,
  angle = grainGradientDefaults.angle,
  grain = grainGradientDefaults.grain,
  grainSize = grainGradientDefaults.grainSize,
  headingColor = grainGradientDefaults.headingColor,
  height = grainGradientDefaults.height,
  borderRadius = grainGradientDefaults.borderRadius,
  className = "",
  children,
  style,
  ...props
}: GrainGradientProps) {
  const gradient =
    type === "linear"
      ? `linear-gradient(${angle}deg, ${colorFrom}, ${colorVia}, ${colorTo})`
      : `radial-gradient(circle at 30% 20%, ${colorFrom}, ${colorVia} 50%, ${colorTo})`;

  return (
    <div
      {...props}
      className={`relative isolate flex w-full items-center justify-center overflow-hidden ${className}`}
      style={{ minHeight: height, background: gradient, borderRadius, ...style }}
    >
      {grain > 0 && (
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 -z-10 mix-blend-overlay"
          style={{ backgroundImage: noise(FREQUENCY[grainSize]), opacity: grain / 100 }}
        />
      )}

      <div className="px-6 text-center" style={{ color: headingColor }}>
        {children ?? (
          <>
            <p className="text-4xl font-semibold tracking-tight">{heading}</p>
            {subheading && <p className="mt-2 text-sm opacity-90">{subheading}</p>}
          </>
        )}
      </div>
    </div>
  );
}
