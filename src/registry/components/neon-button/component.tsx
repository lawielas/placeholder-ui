import type { ComponentPropsWithoutRef, CSSProperties } from "react";

export type NeonButtonConfig = {
  label: string;
  neonColor: string;
  backgroundColor: string;
  textColor: string;
  glow: number;
  borderWidth: number;
  borderRadius: number;
  paddingX: number;
  paddingY: number;
  fontSize: number;
  uppercase: boolean;
};

export const neonButtonDefaults: NeonButtonConfig = {
  // @pui-defaults-start
  label: "Enter",
  neonColor: "#22D3EE",
  backgroundColor: "#020617",
  textColor: "#CFFAFE",
  glow: 18,
  borderWidth: 2,
  borderRadius: 12,
  paddingX: 30,
  paddingY: 12,
  fontSize: 15,
  uppercase: true,
  // @pui-defaults-end
};

type NeonButtonProps = Partial<NeonButtonConfig> & ComponentPropsWithoutRef<"button">;

/** A glowing neon tube that brightens on hover and focus. Pure CSS. */
export function NeonButton({
  label = neonButtonDefaults.label,
  neonColor = neonButtonDefaults.neonColor,
  backgroundColor = neonButtonDefaults.backgroundColor,
  textColor = neonButtonDefaults.textColor,
  glow = neonButtonDefaults.glow,
  borderWidth = neonButtonDefaults.borderWidth,
  borderRadius = neonButtonDefaults.borderRadius,
  paddingX = neonButtonDefaults.paddingX,
  paddingY = neonButtonDefaults.paddingY,
  fontSize = neonButtonDefaults.fontSize,
  uppercase = neonButtonDefaults.uppercase,
  className = "",
  children,
  style,
  type = "button",
  ...props
}: NeonButtonProps) {
  return (
    <button
      {...props}
      type={type}
      className={`inline-flex cursor-pointer items-center justify-center font-semibold tracking-wider [box-shadow:var(--neon-rest)] [text-shadow:0_0_8px_var(--neon)] transition-[box-shadow] duration-300 hover:[box-shadow:var(--neon-hot)] focus-visible:outline-none focus-visible:[box-shadow:var(--neon-hot)] disabled:cursor-not-allowed disabled:opacity-50 motion-reduce:transition-none ${
        uppercase ? "uppercase" : ""
      } ${className}`}
      style={
        {
          "--neon": neonColor,
          "--neon-rest": `0 0 ${glow / 2}px ${neonColor}, inset 0 0 ${glow / 3}px color-mix(in srgb, ${neonColor} 50%, transparent)`,
          "--neon-hot": `0 0 ${glow}px ${neonColor}, 0 0 ${glow * 2}px color-mix(in srgb, ${neonColor} 60%, transparent), inset 0 0 ${glow / 2}px ${neonColor}`,
          backgroundColor,
          color: textColor,
          border: `${borderWidth}px solid ${neonColor}`,
          borderRadius,
          padding: `${paddingY}px ${paddingX}px`,
          fontSize,
          ...style,
        } as CSSProperties
      }
    >
      {children ?? (label.trim() || "Button")}
    </button>
  );
}
