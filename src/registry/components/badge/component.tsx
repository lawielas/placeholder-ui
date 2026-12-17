import type { HTMLAttributes } from "react";

export type BadgeConfig = {
  label: string;
  variant: "solid" | "soft" | "outline";
  color: string;
  textColor: string;
  softColor: string;
  size: "sm" | "md" | "lg";
  shape: "pill" | "rounded";
  dot: "none" | "static" | "pulse";
};

export const badgeDefaults: BadgeConfig = {
  // @pui-defaults-start
  label: "New",
  variant: "soft",
  color: "#6D28D9",
  textColor: "#FFFFFF",
  softColor: "#EDE9FE",
  size: "md",
  shape: "pill",
  dot: "none",
  // @pui-defaults-end
};

type BadgeProps = Partial<BadgeConfig> & HTMLAttributes<HTMLSpanElement>;

const SIZES = {
  sm: "gap-1 px-2 py-0.5 text-[11px]",
  md: "gap-1.5 px-2.5 py-0.5 text-xs",
  lg: "gap-2 px-3 py-1 text-sm",
};

/**
 * A small label for status, counts or categories: solid, soft or outline,
 * with an optional dot that can ping for "live" things. The dot is
 * decorative; put the meaning in the label. Pure CSS (no JavaScript).
 */
export function Badge({
  label = badgeDefaults.label,
  variant = badgeDefaults.variant,
  color = badgeDefaults.color,
  textColor = badgeDefaults.textColor,
  softColor = badgeDefaults.softColor,
  size = badgeDefaults.size,
  shape = badgeDefaults.shape,
  dot = badgeDefaults.dot,
  className = "",
  style,
  children,
  ...props
}: BadgeProps) {
  const colors =
    variant === "solid"
      ? { backgroundColor: color, color: textColor, borderColor: color }
      : variant === "soft"
        ? { backgroundColor: softColor, color, borderColor: softColor }
        : { backgroundColor: "transparent", color, borderColor: color };
  const dotColor = variant === "solid" ? textColor : color;

  return (
    <span
      {...props}
      className={`inline-flex items-center border font-semibold whitespace-nowrap ${SIZES[size]} ${shape === "pill" ? "rounded-full" : "rounded-md"} ${className}`}
      style={{ ...colors, ...style }}
    >
      {dot !== "none" && (
        <span aria-hidden="true" className="relative flex size-1.5">
          {dot === "pulse" && (
            <span className="absolute inline-flex size-full animate-ping rounded-full opacity-75 motion-reduce:animate-none" style={{ backgroundColor: dotColor }} />
          )}
          <span className="relative inline-flex size-1.5 rounded-full" style={{ backgroundColor: dotColor }} />
        </span>
      )}
      {children ?? label}
    </span>
  );
}
