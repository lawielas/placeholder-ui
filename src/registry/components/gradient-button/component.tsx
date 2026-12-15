import type { ComponentPropsWithoutRef } from "react";

export type GradientButtonConfig = {
  label: string;
  gradientFrom: string;
  gradientTo: string;
  gradientAngle: number;
  textColor: string;
  borderRadius: number;
  paddingX: number;
  paddingY: number;
  fontSize: number;
  showArrow: boolean;
};

export const gradientButtonDefaults: GradientButtonConfig = {
  // @pui-defaults-start
  label: "Get Started",
  gradientFrom: "#4338CA",
  gradientTo: "#7E22CE",
  gradientAngle: 90,
  textColor: "#FFFFFF",
  borderRadius: 12,
  paddingX: 24,
  paddingY: 12,
  fontSize: 16,
  showArrow: true,
  // @pui-defaults-end
};

type GradientButtonProps =
  Partial<GradientButtonConfig> &
  ComponentPropsWithoutRef<"button">;

export function GradientButton({
  label = gradientButtonDefaults.label,
  gradientFrom = gradientButtonDefaults.gradientFrom,
  gradientTo = gradientButtonDefaults.gradientTo,
  gradientAngle = gradientButtonDefaults.gradientAngle,
  textColor = gradientButtonDefaults.textColor,
  borderRadius = gradientButtonDefaults.borderRadius,
  paddingX = gradientButtonDefaults.paddingX,
  paddingY = gradientButtonDefaults.paddingY,
  fontSize = gradientButtonDefaults.fontSize,
  showArrow = gradientButtonDefaults.showArrow,
  className = "",
  children,
  style,
  type = "button",
  ...props
}: GradientButtonProps) {
  return (
    <button
      {...props}
      type={type}
      className={`inline-flex cursor-pointer items-center justify-center gap-2 font-semibold transition-opacity duration-200 hover:opacity-90 focus-visible:outline-2 focus-visible:outline-offset-4 disabled:cursor-not-allowed disabled:opacity-50 motion-reduce:transition-none ${className}`}
      style={{
        background: `linear-gradient(${gradientAngle}deg, ${gradientFrom}, ${gradientTo})`,
        color: textColor,
        borderRadius,
        padding: `${paddingY}px ${paddingX}px`,
        fontSize,
        ...style,
      }}
    >
      {children ?? (label.trim() || "Button")}

      {showArrow && (
        <svg
          width="18"
          height="18"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="2"
          strokeLinecap="round"
          strokeLinejoin="round"
          aria-hidden="true"
        >
          <path d="M5 12h14M12 5l7 7-7 7" />
        </svg>
      )}
    </button>
  );
}