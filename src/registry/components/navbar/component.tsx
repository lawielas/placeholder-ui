"use client";

import {
  useEffect,
  useId,
  useRef,
  useState,
  type ComponentPropsWithoutRef,
  type CSSProperties,
} from "react";

import { BrandMark } from "../../shared/parts/brand-mark";

export type NavbarConfig = {
  brand: string;
  /** Your logo as an image URL or data URL; empty shows the sample mark. */
  logo: string;
  links: string[];
  ctaLabel: string;
  showCta: boolean;
  backgroundColor: string;
  textColor: string;
  mutedColor: string;
  accentColor: string;
  ctaTextColor: string;
  borderColor: string;
  height: number;
  borderRadius: number;
  maxWidth: number;
};

export const navbarDefaults: NavbarConfig = {
  // @pui-defaults-start
  brand: "Acme",
  logo: "",
  links: ["Product", "Pricing", "Docs", "Blog"],
  ctaLabel: "Sign up",
  showCta: true,
  backgroundColor: "#FFFFFF",
  textColor: "#0C0A09",
  mutedColor: "#57534E",
  accentColor: "#6D28D9",
  ctaTextColor: "#FFFFFF",
  borderColor: "#E7E5E4",
  height: 64,
  borderRadius: 16,
  maxWidth: 880,
  // @pui-defaults-end
};

export type NavLink = { label: string; href: string };

type NavbarProps = Partial<NavbarConfig> &
  ComponentPropsWithoutRef<"header"> & {
    /** Real links for your app. Falls back to `links` (comma-separated). */
    items?: NavLink[];
    brandHref?: string;
    ctaHref?: string;
  };

/**
 * Responsive navbar. It collapses based on its own width (CSS container
 * queries), so it adapts inside sidebars, previews and full-width layouts.
 */
export function Navbar({
  brand = navbarDefaults.brand,
  logo = navbarDefaults.logo,
  links = navbarDefaults.links,
  ctaLabel = navbarDefaults.ctaLabel,
  showCta = navbarDefaults.showCta,
  backgroundColor = navbarDefaults.backgroundColor,
  textColor = navbarDefaults.textColor,
  mutedColor = navbarDefaults.mutedColor,
  accentColor = navbarDefaults.accentColor,
  ctaTextColor = navbarDefaults.ctaTextColor,
  borderColor = navbarDefaults.borderColor,
  height = navbarDefaults.height,
  borderRadius = navbarDefaults.borderRadius,
  maxWidth = navbarDefaults.maxWidth,
  items,
  brandHref = "#",
  ctaHref = "#",
  className = "",
  style,
  ...props
}: NavbarProps) {
  const menuId = useId();
  const [open, setOpen] = useState(false);
  const toggleRef = useRef<HTMLButtonElement>(null);

  const navLinks: NavLink[] =
    items ??
    links
      .map((label) => label.trim())
      .filter(Boolean)
      .map((label) => ({ label, href: "#" }));

  // Escape closes the menu and returns focus to the toggle.
  useEffect(() => {
    if (!open) return;
    function onKeyDown(event: KeyboardEvent) {
      if (event.key !== "Escape") return;
      setOpen(false);
      toggleRef.current?.focus();
    }
    document.addEventListener("keydown", onKeyDown);
    return () => document.removeEventListener("keydown", onKeyDown);
  }, [open]);

  const cta = showCta && ctaLabel && (
    <a
      href={ctaHref}
      className="inline-flex items-center justify-center rounded-lg px-4 py-2 text-sm font-semibold transition-opacity hover:opacity-90 focus-visible:outline-2 focus-visible:outline-offset-2"
      style={{
        backgroundColor: accentColor,
        color: ctaTextColor,
        outlineColor: accentColor,
      }}
    >
      {ctaLabel}
    </a>
  );

  const linkClass =
    "rounded-md px-3 py-2 text-sm font-medium transition-colors hover:bg-[var(--nav-hover)] hover:text-[var(--nav-text)] focus-visible:outline-2 focus-visible:outline-offset-2";

  return (
    <header
      {...props}
      className={`@container w-full border ${className}`}
      style={
        {
          maxWidth,
          backgroundColor,
          borderColor,
          borderRadius,
          color: textColor,
          "--nav-text": textColor,
          "--nav-hover": `color-mix(in srgb, ${mutedColor} 10%, transparent)`,
          ...style,
        } as CSSProperties
      }
    >
      <div
        className="flex items-center justify-between gap-4 px-4"
        style={{ height }}
      >
        <a
          href={brandHref}
          className="inline-flex items-center gap-2 rounded-md text-base font-semibold tracking-tight focus-visible:outline-2 focus-visible:outline-offset-2"
          style={{ outlineColor: accentColor }}
        >
          <BrandMark
            color={backgroundColor}
            src={logo}
            name={brand}
            accentColor={accentColor}
            className="size-7"
          />
          {brand}
        </a>

        <nav aria-label="Main" className="hidden @xl:block">
          <ul className="flex items-center gap-1">
            {navLinks.map((link) => (
              <li key={link.label}>
                <a
                  href={link.href}
                  className={linkClass}
                  style={{ color: mutedColor, outlineColor: accentColor }}
                >
                  {link.label}
                </a>
              </li>
            ))}
          </ul>
        </nav>

        <div className="hidden @xl:block">{cta}</div>

        <button
          ref={toggleRef}
          type="button"
          aria-expanded={open}
          aria-controls={menuId}
          aria-label={open ? "Close menu" : "Open menu"}
          onClick={() => setOpen((value) => !value)}
          className="grid size-10 cursor-pointer place-items-center rounded-lg transition-colors hover:bg-[var(--nav-hover)] focus-visible:outline-2 @xl:hidden"
          style={{ outlineColor: accentColor }}
        >
          <svg
            viewBox="0 0 24 24"
            width="20"
            height="20"
            aria-hidden="true"
            fill="none"
            stroke="currentColor"
            strokeWidth="2"
            strokeLinecap="round"
          >
            {open ? (
              <path d="M18 6 6 18M6 6l12 12" />
            ) : (
              <path d="M4 7h16M4 12h16M4 17h16" />
            )}
          </svg>
        </button>
      </div>

      <div
        id={menuId}
        hidden={!open}
        className="border-t px-3 pt-2 pb-3 @xl:hidden"
        style={{ borderColor }}
      >
        <nav aria-label="Main mobile">
          <ul className="flex flex-col">
            {navLinks.map((link) => (
              <li key={link.label}>
                <a
                  href={link.href}
                  onClick={() => setOpen(false)}
                  className={`block ${linkClass}`}
                  style={{ color: mutedColor, outlineColor: accentColor }}
                >
                  {link.label}
                </a>
              </li>
            ))}
          </ul>
        </nav>
        {cta && <div className="mt-2 px-1 [&>a]:w-full">{cta}</div>}
      </div>
    </header>
  );
}
