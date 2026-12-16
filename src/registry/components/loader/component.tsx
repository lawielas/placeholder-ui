import type { ComponentPropsWithoutRef, CSSProperties } from "react";

export type LoaderConfig = {
  variant: "spinner" | "dots" | "pulse" | "orbit" | "ping";
  label: string;
  color: string;
  secondaryColor: string;
  size: number;
  speed: number;
  showLabel: boolean;
  labelColor: string;
};

export const loaderDefaults: LoaderConfig = {
  // @pui-defaults-start
  variant: "orbit",
  label: "Loading",
  color: "#7C3AED",
  secondaryColor: "#F472B6",
  size: 48,
  speed: 1000,
  showLabel: false,
  labelColor: "#57534E",
  // @pui-defaults-end
};

type LoaderProps = Partial<LoaderConfig> & ComponentPropsWithoutRef<"div">;

/**
 * Five loading styles built on Tailwind's spin, bounce, pulse and ping
 * animations. Announced as a status; reduced motion slows it right down.
 */
export function Loader({
  variant = loaderDefaults.variant,
  label = loaderDefaults.label,
  color = loaderDefaults.color,
  secondaryColor = loaderDefaults.secondaryColor,
  size = loaderDefaults.size,
  speed = loaderDefaults.speed,
  showLabel = loaderDefaults.showLabel,
  labelColor = loaderDefaults.labelColor,
  className = "",
  style,
  ...props
}: LoaderProps) {
  const timing = (delay = 0, reverse = false): CSSProperties => ({
    animationDuration: `${speed}ms`,
    animationDelay: `${delay}ms`,
    animationDirection: reverse ? "reverse" : undefined,
  });
  const ring = Math.max(2, Math.round(size / 10));
  const slow = "motion-reduce:[animation-duration:3s]";

  let graphic;
  if (variant === "spinner") {
    graphic = (
      <span
        className={`block animate-spin rounded-full ${slow}`}
        style={{ width: size, height: size, border: `${ring}px solid ${secondaryColor}40`, borderTopColor: color, ...timing() }}
      />
    );
  } else if (variant === "dots") {
    graphic = (
      <span className="flex items-end" style={{ gap: size / 8, height: size }}>
        {[0, 1, 2].map((i) => (
          <span
            key={i}
            className={`block animate-bounce rounded-full ${slow}`}
            style={{ width: size / 4, height: size / 4, backgroundColor: i === 1 ? secondaryColor : color, ...timing(i * (speed / 6)) }}
          />
        ))}
      </span>
    );
  } else if (variant === "pulse") {
    graphic = (
      <span className="flex items-center" style={{ gap: size / 10, height: size }}>
        {[0, 1, 2, 3].map((i) => (
          <span
            key={i}
            className={`block animate-pulse rounded-full ${slow}`}
            style={{ width: size / 7, height: size * (i % 2 ? 0.6 : 1), backgroundColor: i % 2 ? secondaryColor : color, ...timing(i * (speed / 8)) }}
          />
        ))}
      </span>
    );
  } else if (variant === "orbit") {
    graphic = (
      <span className="relative block" style={{ width: size, height: size }}>
        <span
          className={`absolute inset-0 animate-spin rounded-full ${slow}`}
          style={{ border: `${ring}px solid transparent`, borderTopColor: color, borderRightColor: color, ...timing() }}
        />
        <span
          className={`absolute animate-spin rounded-full ${slow}`}
          style={{ inset: ring * 2, border: `${ring}px solid transparent`, borderBottomColor: secondaryColor, borderLeftColor: secondaryColor, ...timing(0, true) }}
        />
      </span>
    );
  } else {
    graphic = (
      <span className="relative grid place-items-center" style={{ width: size, height: size }}>
        <span className={`absolute inset-0 animate-ping rounded-full opacity-60 ${slow}`} style={{ backgroundColor: secondaryColor, ...timing() }} />
        <span className="relative rounded-full" style={{ width: size / 2, height: size / 2, backgroundColor: color }} />
      </span>
    );
  }

  return (
    <div {...props} role="status" className={`inline-flex flex-col items-center gap-3 ${className}`} style={style}>
      <span aria-hidden="true">{graphic}</span>
      <span className={showLabel ? "text-sm font-medium" : "sr-only"} style={showLabel ? { color: labelColor } : undefined}>
        {label}
      </span>
    </div>
  );
}
