import type { HTMLAttributes } from "react";

export type StatusIndicatorConfig = {
  label: string;
  dotColor: string;
  pulse: boolean;
  variant: "pill" | "plain";
  size: "sm" | "md" | "lg";
  textColor: string;
  backgroundColor: string;
  borderColor: string;
};

export const statusIndicatorDefaults: StatusIndicatorConfig = {
  // @pui-defaults-start
  label: "All systems operational",
  dotColor: "#16A34A",
  pulse: true,
  variant: "pill",
  size: "md",
  textColor: "#14532D",
  backgroundColor: "#F0FDF4",
  borderColor: "#BBF7D0",
  // @pui-defaults-end
};

type StatusIndicatorProps = Partial<StatusIndicatorConfig> & HTMLAttributes<HTMLSpanElement>;

const SIZES = {
  sm: { text: "text-xs gap-1.5", dot: "size-1.5", pad: "px-2.5 py-1" },
  md: { text: "text-sm gap-2", dot: "size-2", pad: "px-3 py-1.5" },
  lg: { text: "text-base gap-2.5", dot: "size-2.5", pad: "px-4 py-2" },
};

/**
 * A colored dot with a label, e.g. "All systems operational". The label
 * carries the meaning (the dot is decorative), so it works without color.
 * The dot can pulse (Tailwind's animate-ping), and is still with reduced
 * motion. Pure CSS.
 */
export function StatusIndicator({
  label = statusIndicatorDefaults.label,
  dotColor = statusIndicatorDefaults.dotColor,
  pulse = statusIndicatorDefaults.pulse,
  variant = statusIndicatorDefaults.variant,
  size = statusIndicatorDefaults.size,
  textColor = statusIndicatorDefaults.textColor,
  backgroundColor = statusIndicatorDefaults.backgroundColor,
  borderColor = statusIndicatorDefaults.borderColor,
  className = "",
  style,
  children,
  ...props
}: StatusIndicatorProps) {
  const sizes = SIZES[size];
  const pill = variant === "pill";

  return (
    <span
      {...props}
      className={`inline-flex items-center font-medium ${sizes.text} ${pill ? `rounded-full border ${sizes.pad}` : ""} ${className}`}
      style={{ color: textColor, ...(pill && { backgroundColor, borderColor }), ...style }}
    >
      <span aria-hidden="true" className={`relative flex ${sizes.dot}`}>
        {pulse && <span className="absolute inline-flex size-full animate-ping rounded-full opacity-75 motion-reduce:animate-none" style={{ backgroundColor: dotColor }} />}
        <span className={`relative inline-flex rounded-full ${sizes.dot}`} style={{ backgroundColor: dotColor }} />
      </span>
      {children ?? label}
    </span>
  );
}
