"use client";

import { useEffect, useRef, type ComponentPropsWithoutRef } from "react";

export type ParticleNetworkConfig = {
  heading: string;
  subheading: string;
  baseColor: string;
  headingColor: string;
  particleColor: string;
  lineColor: string;
  particleCount: number;
  linkDistance: number;
  speed: number;
  interactive: boolean;
  height: number;
  borderRadius: number;
};

export const particleNetworkDefaults: ParticleNetworkConfig = {
  // @pui-defaults-start
  heading: "Particle Network",
  subheading: "Drifting points that link up when they get close. Move your pointer.",
  baseColor: "#0B1120",
  headingColor: "#F8FAFC",
  particleColor: "#A5B4FC",
  lineColor: "#6366F1",
  particleCount: 70,
  linkDistance: 120,
  speed: 4,
  interactive: true,
  height: 400,
  borderRadius: 24,
  // @pui-defaults-end
};

type ParticleNetworkProps = Partial<ParticleNetworkConfig> & ComponentPropsWithoutRef<"div">;

function seeded(seed: number) {
  return () => {
    seed = (seed + 0x6d2b79f5) | 0;
    let t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

/**
 * Points drift on a canvas and link up with lines when they get close.
 * The pointer acts as one more point that gently pulls on its neighbours.
 * Pauses off-screen; draws one still frame with reduced motion.
 */
export function ParticleNetwork({
  heading = particleNetworkDefaults.heading,
  subheading = particleNetworkDefaults.subheading,
  baseColor = particleNetworkDefaults.baseColor,
  headingColor = particleNetworkDefaults.headingColor,
  particleColor = particleNetworkDefaults.particleColor,
  lineColor = particleNetworkDefaults.lineColor,
  particleCount = particleNetworkDefaults.particleCount,
  linkDistance = particleNetworkDefaults.linkDistance,
  speed = particleNetworkDefaults.speed,
  interactive = particleNetworkDefaults.interactive,
  height = particleNetworkDefaults.height,
  borderRadius = particleNetworkDefaults.borderRadius,
  className = "",
  children,
  style,
  ...props
}: ParticleNetworkProps) {
  const rootRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const root = rootRef.current;
    const canvas = canvasRef.current;
    const context = canvas?.getContext("2d");
    if (!root || !canvas || !context) return;

    const random = seeded(11);
    const points = Array.from({ length: particleCount }, () => {
      const angle = random() * Math.PI * 2;
      return { x: random(), y: random(), vx: Math.cos(angle), vy: Math.sin(angle), size: 1 + random() * 1.5 };
    });
    const reduced = window.matchMedia?.("(prefers-reduced-motion: reduce)").matches;
    const pointer = { x: 0, y: 0, active: false };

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

    let frame = 0;
    let last = performance.now();
    let visible = true;

    const link = (ax: number, ay: number, bx: number, by: number, strength: number) => {
      const distance = Math.hypot(ax - bx, ay - by);
      if (distance > linkDistance) return;
      context.globalAlpha = (1 - distance / linkDistance) * strength;
      context.beginPath();
      context.moveTo(ax, ay);
      context.lineTo(bx, by);
      context.stroke();
    };

    const draw = (time: number) => {
      const step = Math.min(64, time - last) / 1000;
      last = time;
      context.clearRect(0, 0, width, heightPx);

      for (const point of points) {
        point.x += (point.vx * speed * 4 * step) / Math.max(1, width);
        point.y += (point.vy * speed * 4 * step) / Math.max(1, heightPx);
        if (point.x < 0 || point.x > 1) point.vx *= -1;
        if (point.y < 0 || point.y > 1) point.vy *= -1;
        point.x = Math.min(1, Math.max(0, point.x));
        point.y = Math.min(1, Math.max(0, point.y));

        if (pointer.active) {
          const dx = pointer.x - point.x * width;
          const dy = pointer.y - point.y * heightPx;
          const distance = Math.hypot(dx, dy);
          if (distance < linkDistance && distance > 1) {
            point.x += (dx / distance) * 12 * step / Math.max(1, width);
            point.y += (dy / distance) * 12 * step / Math.max(1, heightPx);
          }
        }
      }

      context.strokeStyle = lineColor;
      context.lineWidth = 1;
      for (let i = 0; i < points.length; i++) {
        const a = points[i];
        for (let j = i + 1; j < points.length; j++) {
          const b = points[j];
          link(a.x * width, a.y * heightPx, b.x * width, b.y * heightPx, 0.6);
        }
        if (pointer.active) link(a.x * width, a.y * heightPx, pointer.x, pointer.y, 0.9);
      }

      context.fillStyle = particleColor;
      for (const point of points) {
        context.globalAlpha = 0.9;
        context.beginPath();
        context.arc(point.x * width, point.y * heightPx, point.size, 0, Math.PI * 2);
        context.fill();
      }
      context.globalAlpha = 1;
      if (!reduced && visible) frame = requestAnimationFrame(draw);
    };

    draw(last);
    if (reduced) return;

    const move = (event: PointerEvent) => {
      const box = canvas.getBoundingClientRect();
      pointer.x = event.clientX - box.left;
      pointer.y = event.clientY - box.top;
      pointer.active = true;
    };
    const leave = () => {
      pointer.active = false;
    };
    if (interactive) {
      root.addEventListener("pointermove", move);
      root.addEventListener("pointerleave", leave);
    }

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
      root.removeEventListener("pointermove", move);
      root.removeEventListener("pointerleave", leave);
      resizeObserver?.disconnect();
      intersection?.disconnect();
    };
  }, [particleCount, linkDistance, speed, interactive, particleColor, lineColor]);

  return (
    <div
      {...props}
      ref={rootRef}
      className={`relative isolate flex w-full items-center justify-center overflow-hidden ${className}`}
      style={{ minHeight: height, backgroundColor: baseColor, borderRadius, ...style }}
    >
      <canvas ref={canvasRef} aria-hidden="true" className="pointer-events-none absolute inset-0 -z-10 size-full" />

      <div className="px-6 text-center" style={{ color: headingColor }}>
        {children ?? (
          <>
            <p className="text-4xl font-semibold tracking-tight">{heading}</p>
            {subheading && <p className="mt-2 text-sm opacity-80">{subheading}</p>}
          </>
        )}
      </div>
    </div>
  );
}
