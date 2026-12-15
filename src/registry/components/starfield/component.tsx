"use client";

import { useEffect, useRef, type ComponentPropsWithoutRef } from "react";

export type StarfieldConfig = {
  heading: string;
  subheading: string;
  baseColor: string;
  starColor: string;
  headingColor: string;
  starCount: number;
  drift: number;
  twinkle: boolean;
  shootingStars: boolean;
  nebula: boolean;
  nebulaColor: string;
  height: number;
  borderRadius: number;
};

export const starfieldDefaults: StarfieldConfig = {
  // @pui-defaults-start
  heading: "Starfield",
  subheading: "Drifting, twinkling stars with the odd shooting star.",
  baseColor: "#020617",
  starColor: "#FFFFFF",
  headingColor: "#F8FAFC",
  starCount: 220,
  drift: 8,
  twinkle: true,
  shootingStars: true,
  nebula: true,
  nebulaColor: "#6366F1",
  height: 380,
  borderRadius: 20,
  // @pui-defaults-end
};

type StarfieldProps = Partial<StarfieldConfig> & ComponentPropsWithoutRef<"div">;

function seeded(seed: number) {
  return () => {
    seed = (seed + 0x6d2b79f5) | 0;
    let t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

/**
 * Stars drawn on a canvas. The loop pauses while the section is off-screen,
 * and draws a single still frame with reduced motion.
 */
export function Starfield({
  heading = starfieldDefaults.heading,
  subheading = starfieldDefaults.subheading,
  baseColor = starfieldDefaults.baseColor,
  starColor = starfieldDefaults.starColor,
  headingColor = starfieldDefaults.headingColor,
  starCount = starfieldDefaults.starCount,
  drift = starfieldDefaults.drift,
  twinkle = starfieldDefaults.twinkle,
  shootingStars = starfieldDefaults.shootingStars,
  nebula = starfieldDefaults.nebula,
  nebulaColor = starfieldDefaults.nebulaColor,
  height = starfieldDefaults.height,
  borderRadius = starfieldDefaults.borderRadius,
  className = "",
  children,
  style,
  ...props
}: StarfieldProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    const context = canvas?.getContext("2d");
    if (!canvas || !context) return;

    const random = seeded(42);
    const stars = Array.from({ length: starCount }, () => ({
      x: random(),
      y: random(),
      size: random() * 1.4 + 0.3,
      phase: random() * Math.PI * 2,
      speed: random() * 0.8 + 0.2,
    }));
    const reduced = window.matchMedia?.("(prefers-reduced-motion: reduce)").matches;

    let width = 0;
    let heightPx = 0;
    const resize = () => {
      const ratio = window.devicePixelRatio || 1;
      width = canvas.clientWidth;
      heightPx = canvas.clientHeight;
      canvas.width = width * ratio;
      canvas.height = heightPx * ratio;
      context.setTransform(ratio, 0, 0, ratio, 0, 0);
    };
    resize();

    let shooting: { x: number; y: number; life: number } | null = null;
    let nextShot = 2000;
    let frame = 0;
    let last = performance.now();
    let elapsed = 0;
    let visible = true;

    const draw = (time: number) => {
      const delta = Math.min(64, time - last);
      last = time;
      elapsed += delta;
      context.clearRect(0, 0, width, heightPx);
      context.fillStyle = starColor;

      for (const star of stars) {
        const x = ((star.x * width - (elapsed / 1000) * drift * star.speed) % width + width) % width;
        const alpha = twinkle ? 0.55 + 0.45 * Math.sin(elapsed / 600 * star.speed + star.phase) : 0.85;
        context.globalAlpha = Math.max(0.1, alpha);
        context.beginPath();
        context.arc(x, star.y * heightPx, star.size, 0, Math.PI * 2);
        context.fill();
      }

      if (shootingStars) {
        nextShot -= delta;
        if (!shooting && nextShot <= 0) {
          shooting = { x: Math.random() * width * 0.6 + width * 0.3, y: Math.random() * heightPx * 0.4, life: 1 };
          nextShot = 3000 + Math.random() * 4000;
        }
        if (shooting) {
          shooting.x -= delta * 0.6;
          shooting.y += delta * 0.25;
          shooting.life -= delta / 900;
          const gradient = context.createLinearGradient(shooting.x, shooting.y, shooting.x + 80, shooting.y - 34);
          gradient.addColorStop(0, starColor);
          gradient.addColorStop(1, "transparent");
          context.globalAlpha = Math.max(0, shooting.life);
          context.strokeStyle = gradient;
          context.lineWidth = 1.5;
          context.beginPath();
          context.moveTo(shooting.x, shooting.y);
          context.lineTo(shooting.x + 80, shooting.y - 34);
          context.stroke();
          if (shooting.life <= 0) shooting = null;
        }
      }
      context.globalAlpha = 1;
      if (!reduced && visible) frame = requestAnimationFrame(draw);
    };

    draw(last);
    if (reduced) return;

    const resizeObserver = typeof ResizeObserver !== "undefined" ? new ResizeObserver(resize) : null;
    resizeObserver?.observe(canvas);
    const intersection =
      typeof IntersectionObserver !== "undefined"
        ? new IntersectionObserver(([entry]) => {
            visible = entry.isIntersecting;
            cancelAnimationFrame(frame);
            if (visible) {
              last = performance.now();
              frame = requestAnimationFrame(draw);
            }
          })
        : null;
    intersection?.observe(canvas);

    return () => {
      cancelAnimationFrame(frame);
      resizeObserver?.disconnect();
      intersection?.disconnect();
    };
  }, [starCount, drift, twinkle, shootingStars, starColor]);

  return (
    <div
      {...props}
      className={`relative isolate flex w-full items-center justify-center overflow-hidden ${className}`}
      style={{ minHeight: height, backgroundColor: baseColor, borderRadius, ...style }}
    >
      {nebula && (
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 -z-20"
          style={{
            background: `radial-gradient(ellipse at 30% 70%, color-mix(in srgb, ${nebulaColor} 35%, transparent), transparent 55%), radial-gradient(ellipse at 75% 30%, color-mix(in srgb, ${nebulaColor} 20%, transparent), transparent 50%)`,
          }}
        />
      )}
      <canvas ref={canvasRef} aria-hidden="true" className="pointer-events-none absolute inset-0 -z-10 size-full" />

      <div className="px-6 text-center" style={{ color: headingColor }}>
        {children ?? (
          <>
            <p className="text-4xl font-semibold tracking-tight">{heading}</p>
            {subheading && <p className="mt-2 text-sm opacity-75">{subheading}</p>}
          </>
        )}
      </div>
    </div>
  );
}
