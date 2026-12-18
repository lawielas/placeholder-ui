"use client";

import { useId, useState, type ComponentPropsWithoutRef, type MouseEvent } from "react";

export type ThemeToggleConfig = {
  label: string;
  variant: "icon" | "pill";
  startDark: boolean;
  applyToPage: boolean;
  size: number;
  lightColor: string;
  lightIconColor: string;
  darkColor: string;
  darkIconColor: string;
};

export const themeToggleDefaults: ThemeToggleConfig = {
  // @pui-defaults-start
  label: "Dark mode",
  variant: "icon",
  startDark: false,
  applyToPage: false,
  size: 44,
  lightColor: "#FEF3C7",
  lightIconColor: "#B45309",
  darkColor: "#1E1B4B",
  darkIconColor: "#E0E7FF",
  // @pui-defaults-end
};

type ThemeToggleProps = Partial<ThemeToggleConfig> &
  Omit<ComponentPropsWithoutRef<"button">, "onChange"> & {
    onThemeChange?: (theme: "light" | "dark") => void;
  };

/** Sun rays: eight short strokes around the center. */
const RAYS = Array.from({ length: 8 }, (_, index) => {
  const angle = (index * Math.PI) / 4;
  const [x1, y1, x2, y2] = [9, 9, 11.5, 11.5].map((r, i) => (i % 2 === 0 ? 12 + Math.cos(angle) * r : 12 + Math.sin(angle) * r));
  return `M${x1.toFixed(2)} ${y1.toFixed(2)}L${x2.toFixed(2)} ${y2.toFixed(2)}`;
}).join("");

/**
 * A dark-mode toggle whose sun morphs into a moon (a mask circle slides
 * over the sun to make the crescent; the rays shrink away). It's a toggle
 * button: the name stays "Dark mode" and aria-pressed says whether it's on.
 * Optionally applies the theme to the page: a "dark" class and
 * color-scheme on <html>, which Tailwind's dark: variant can use.
 */
export function ThemeToggle({
  label = themeToggleDefaults.label,
  variant = themeToggleDefaults.variant,
  startDark = themeToggleDefaults.startDark,
  applyToPage = themeToggleDefaults.applyToPage,
  size = themeToggleDefaults.size,
  lightColor = themeToggleDefaults.lightColor,
  lightIconColor = themeToggleDefaults.lightIconColor,
  darkColor = themeToggleDefaults.darkColor,
  darkIconColor = themeToggleDefaults.darkIconColor,
  onThemeChange,
  className = "",
  style,
  onClick,
  type = "button",
  ...props
}: ThemeToggleProps) {
  const maskId = `${useId().replace(/:/g, "")}-moon`;
  const [dark, setDark] = useState(startDark);

  function toggle(event: MouseEvent<HTMLButtonElement>) {
    onClick?.(event);
    if (event.defaultPrevented) return;
    const next = !dark;
    setDark(next);
    if (applyToPage) {
      document.documentElement.classList.toggle("dark", next);
      document.documentElement.style.colorScheme = next ? "dark" : "light";
    }
    onThemeChange?.(next ? "dark" : "light");
  }

  const motion = "transition-all duration-500 ease-[cubic-bezier(0.34,1.4,0.64,1)] motion-reduce:transition-none";
  const iconSize = variant === "pill" ? size * 0.5 : size * 0.55;

  const icon = (
    <svg viewBox="0 0 24 24" width={iconSize} height={iconSize} aria-hidden="true" className={`${motion} ${dark ? "rotate-0" : "rotate-90"}`}>
      <mask id={maskId}>
        <rect width="24" height="24" fill="white" />
        <circle className={motion} cx={dark ? 17.5 : 30} cy={dark ? 6.5 : -6} r="7.5" fill="black" />
      </mask>
      <circle className={motion} cx="12" cy="12" r={dark ? 9.5 : 5} fill="currentColor" mask={`url(#${maskId})`} />
      <path
        d={RAYS}
        stroke="currentColor"
        strokeWidth="2"
        strokeLinecap="round"
        className={motion}
        style={{ opacity: dark ? 0 : 1, scale: dark ? "0.4" : "1", transformOrigin: "12px 12px" }}
      />
    </svg>
  );

  const background = dark ? darkColor : lightColor;
  const color = dark ? darkIconColor : lightIconColor;

  return (
    <button
      {...props}
      type={type}
      aria-pressed={dark}
      onClick={toggle}
      className={`relative inline-flex shrink-0 cursor-pointer items-center rounded-full transition-colors duration-500 focus-visible:outline-2 focus-visible:outline-offset-2 motion-reduce:transition-none ${
        variant === "pill" ? "p-1" : "justify-center"
      } ${className}`}
      style={{
        width: variant === "pill" ? size * 1.9 : size,
        height: size,
        backgroundColor: background,
        color,
        outlineColor: color,
        boxShadow: "inset 0 0 0 1px rgb(0 0 0 / 0.08)",
        ...style,
      }}
    >
      <span className="sr-only">{label}</span>
      {variant === "pill" ? (
        <span
          aria-hidden="true"
          className={`grid place-items-center rounded-full shadow-md ${motion}`}
          style={{
            width: size - 8,
            height: size - 8,
            translate: dark ? `${size * 1.9 - size}px 0` : "0 0",
            backgroundColor: dark ? darkIconColor : "#FFFFFF",
            color: dark ? darkColor : lightIconColor,
          }}
        >
          {icon}
        </span>
      ) : (
        icon
      )}
    </button>
  );
}
