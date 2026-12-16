"use client";

import { useEffect, useRef, type ComponentPropsWithoutRef } from "react";

export type MeshGradientConfig = {
  heading: string;
  subheading: string;
  colorA: string;
  colorB: string;
  colorC: string;
  colorD: string;
  baseColor: string;
  headingColor: string;
  scrim: number;
  animate: boolean;
  speed: number;
  height: number;
  borderRadius: number;
};

export const meshGradientDefaults: MeshGradientConfig = {
  // @pui-defaults-start
  heading: "Mesh Gradient",
  subheading: "Four colors melting into each other, always moving.",
  colorA: "#F472B6",
  colorB: "#818CF8",
  colorC: "#22D3EE",
  colorD: "#FBBF24",
  baseColor: "#1E1B4B",
  headingColor: "#FFFFFF",
  scrim: 10,
  animate: true,
  speed: 20,
  height: 360,
  borderRadius: 20,
  // @pui-defaults-end
};

type MeshGradientProps = Partial<MeshGradientConfig> & ComponentPropsWithoutRef<"div">;

/**
 * Four corner colors blended into a mesh. An oversized layer rotates and
 * breathes slowly, so the colors flow without any visible edges.
 */
export function MeshGradient({
  heading = meshGradientDefaults.heading,
  subheading = meshGradientDefaults.subheading,
  colorA = meshGradientDefaults.colorA,
  colorB = meshGradientDefaults.colorB,
  colorC = meshGradientDefaults.colorC,
  colorD = meshGradientDefaults.colorD,
  baseColor = meshGradientDefaults.baseColor,
  headingColor = meshGradientDefaults.headingColor,
  scrim = meshGradientDefaults.scrim,
  animate = meshGradientDefaults.animate,
  speed = meshGradientDefaults.speed,
  height = meshGradientDefaults.height,
  borderRadius = meshGradientDefaults.borderRadius,
  className = "",
  children,
  style,
  ...props
}: MeshGradientProps) {
  const meshRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const mesh = meshRef.current;
    if (!animate || !mesh || typeof mesh.animate !== "function") return;
    if (window.matchMedia?.("(prefers-reduced-motion: reduce)").matches) return;

    const animation = mesh.animate(
      [
        { transform: "rotate(0deg) scale(1)" },
        { transform: "rotate(180deg) scale(1.15)" },
        { transform: "rotate(360deg) scale(1)" },
      ],
      { duration: speed * 1000, iterations: Infinity },
    );
    return () => animation.cancel();
  }, [animate, speed]);

  return (
    <div
      {...props}
      className={`relative isolate flex w-full items-center justify-center overflow-hidden ${className}`}
      style={{ minHeight: height, backgroundColor: baseColor, borderRadius, ...style }}
    >
      <div
        ref={meshRef}
        aria-hidden="true"
        className="pointer-events-none absolute -inset-1/2 -z-20 blur-3xl"
        style={{
          // Filled with a mesh color (not the dark base) so blends stay vivid.
          backgroundColor: colorB,
          backgroundImage: [
            `radial-gradient(at 15% 20%, ${colorA} 0px, transparent 55%)`,
            `radial-gradient(at 85% 15%, ${colorB} 0px, transparent 55%)`,
            `radial-gradient(at 85% 85%, ${colorC} 0px, transparent 55%)`,
            `radial-gradient(at 15% 80%, ${colorD} 0px, transparent 55%)`,
          ].join(", "),
        }}
      />
      {scrim > 0 && (
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 -z-10"
          style={{ backgroundColor: `color-mix(in srgb, ${baseColor} ${scrim}%, transparent)` }}
        />
      )}

      <div className="px-6 text-center drop-shadow-sm" style={{ color: headingColor }}>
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
