import type { ComponentPropsWithoutRef, CSSProperties } from "react";

import { BrandMark } from "../../shared/parts/brand-mark";

export type HeroSectionConfig = {
  badge: string;
  headline: string;
  highlight: string;
  subheading: string;
  primaryLabel: string;
  primaryHref: string;
  secondaryLabel: string;
  secondaryHref: string;
  proof: string;
  layout: "centered" | "split";
  backdrop: "none" | "dots" | "glow";
  headingLevel: "h1" | "h2";
  backgroundColor: string;
  textColor: string;
  mutedColor: string;
  accentColor: string;
  accentTextColor: string;
  borderColor: string;
  borderRadius: number;
};

export const heroSectionDefaults: HeroSectionConfig = {
  // @pui-defaults-start
  badge: "New: brand kits are here",
  headline: "Ship a polished product in days, not months",
  highlight: "in days",
  subheading:
    "Accessible, customizable components you copy straight into your app. No package to install, nothing to keep updated.",
  primaryLabel: "Get started",
  primaryHref: "#",
  secondaryLabel: "See how it works",
  secondaryHref: "#",
  proof: "Trusted by 2,000+ teams",
  layout: "split",
  backdrop: "glow",
  headingLevel: "h1",
  backgroundColor: "#FFFFFF",
  textColor: "#1C1917",
  mutedColor: "#57534E",
  accentColor: "#6D28D9",
  accentTextColor: "#FFFFFF",
  borderColor: "#E7E5E4",
  borderRadius: 12,
  // @pui-defaults-end
};

type HeroSectionProps = Partial<HeroSectionConfig> &
  ComponentPropsWithoutRef<"section">;

/** Splits the headline around the first match of `highlight` (case-insensitive). */
function splitHeadline(headline: string, highlight: string) {
  const index = highlight.trim()
    ? headline.toLowerCase().indexOf(highlight.trim().toLowerCase())
    : -1;
  if (index < 0) return null;
  const end = index + highlight.trim().length;
  return [
    headline.slice(0, index),
    headline.slice(index, end),
    headline.slice(end),
  ] as const;
}

/**
 * A landing page hero: badge, headline with a highlighted phrase, supporting
 * text, two calls to action and a line of social proof. The split layout adds
 * a decorative product preview. It lays out by its own width (container
 * queries), so it fits a full page or a narrow column.
 */
export function HeroSection({
  badge = heroSectionDefaults.badge,
  headline = heroSectionDefaults.headline,
  highlight = heroSectionDefaults.highlight,
  subheading = heroSectionDefaults.subheading,
  primaryLabel = heroSectionDefaults.primaryLabel,
  primaryHref = heroSectionDefaults.primaryHref,
  secondaryLabel = heroSectionDefaults.secondaryLabel,
  secondaryHref = heroSectionDefaults.secondaryHref,
  proof = heroSectionDefaults.proof,
  layout = heroSectionDefaults.layout,
  backdrop = heroSectionDefaults.backdrop,
  headingLevel = heroSectionDefaults.headingLevel,
  backgroundColor = heroSectionDefaults.backgroundColor,
  textColor = heroSectionDefaults.textColor,
  mutedColor = heroSectionDefaults.mutedColor,
  accentColor = heroSectionDefaults.accentColor,
  accentTextColor = heroSectionDefaults.accentTextColor,
  borderColor = heroSectionDefaults.borderColor,
  borderRadius = heroSectionDefaults.borderRadius,
  className = "",
  style,
  ...props
}: HeroSectionProps) {
  const Heading = headingLevel;
  const parts = splitHeadline(headline, highlight);
  const split = layout === "split";

  const backdropStyle: CSSProperties =
    backdrop === "dots"
      ? {
          backgroundImage: `radial-gradient(${borderColor} 1px, transparent 1px)`,
          backgroundSize: "22px 22px",
        }
      : backdrop === "glow"
        ? {
            backgroundImage: `radial-gradient(60% 55% at 50% 0%, ${accentColor}26, transparent 70%)`,
          }
        : {};

  return (
    <section
      {...props}
      className={`@container relative w-full overflow-hidden ${className}`}
      style={{ backgroundColor, color: textColor, ...backdropStyle, ...style }}
    >
      <div
        className={`mx-auto grid max-w-6xl gap-12 px-6 py-16 @3xl:px-10 @3xl:py-24 ${
          split
            ? "items-center @4xl:grid-cols-[1.1fr_1fr]"
            : "justify-items-center text-center"
        }`}
      >
        <div
          className={`flex flex-col gap-6 ${split ? "items-start" : "max-w-3xl items-center"}`}
        >
          {badge && (
            <p
              className="inline-flex items-center gap-2 border px-3 py-1 text-sm font-medium"
              style={{ borderColor, borderRadius: 999, backgroundColor }}
            >
              <span
                aria-hidden="true"
                className="size-2 rounded-full"
                style={{ backgroundColor: accentColor }}
              />
              {badge}
            </p>
          )}

          <Heading className="text-4xl leading-[1.08] font-semibold tracking-tight text-balance @2xl:text-5xl @5xl:text-6xl">
            {parts ? (
              <>
                {parts[0]}
                <span style={{ color: accentColor }}>{parts[1]}</span>
                {parts[2]}
              </>
            ) : (
              headline
            )}
          </Heading>

          {subheading && (
            <p
              className="max-w-2xl text-lg leading-relaxed text-pretty @2xl:text-xl"
              style={{ color: mutedColor }}
            >
              {subheading}
            </p>
          )}

          {(primaryLabel || secondaryLabel) && (
            <div className="flex flex-wrap items-center gap-3">
              {primaryLabel && (
                <a
                  href={primaryHref}
                  className="inline-flex min-h-11 items-center px-5 text-base font-semibold transition-[filter,transform] hover:brightness-110 focus-visible:outline-2 focus-visible:outline-offset-2 active:scale-[0.98] motion-reduce:transition-none"
                  style={{
                    backgroundColor: accentColor,
                    color: accentTextColor,
                    borderRadius,
                    outlineColor: accentColor,
                  }}
                >
                  {primaryLabel}
                </a>
              )}
              {secondaryLabel && (
                <a
                  href={secondaryHref}
                  className="inline-flex min-h-11 items-center gap-2 border px-5 text-base font-semibold transition-colors focus-visible:outline-2 focus-visible:outline-offset-2"
                  style={{
                    borderColor,
                    borderRadius,
                    color: textColor,
                    outlineColor: accentColor,
                    backgroundColor,
                  }}
                >
                  {secondaryLabel}
                  <span aria-hidden="true">→</span>
                </a>
              )}
            </div>
          )}

          {proof && (
            <p
              className="flex items-center gap-3 text-sm"
              style={{ color: mutedColor }}
            >
              <span aria-hidden="true" className="flex -space-x-2">
                {["#F59E0B", "#10B981", "#3B82F6", accentColor].map((color) => (
                  <span
                    key={color}
                    className="size-7 rounded-full border-2"
                    style={{
                      backgroundColor: color,
                      borderColor: backgroundColor,
                    }}
                  />
                ))}
              </span>
              {proof}
            </p>
          )}
        </div>

        {split && (
          // A decorative product window; it carries no information.
          <div
            aria-hidden="true"
            className="w-full max-w-xl justify-self-center border shadow-xl"
            style={{
              borderColor,
              borderRadius: borderRadius + 4,
              backgroundColor,
            }}
          >
            <div
              className="flex items-center gap-1.5 border-b px-4 py-3"
              style={{ borderColor }}
            >
              {[0, 1, 2].map((dot) => (
                <span
                  key={dot}
                  className="size-2.5 rounded-full"
                  style={{ backgroundColor: borderColor }}
                />
              ))}
              <span
                className="ml-3 flex items-center gap-1.5 text-xs font-semibold"
                style={{ color: mutedColor }}
              >
                <BrandMark
                  color={backgroundColor}
                  accentColor={accentColor}
                  className="size-4"
                />
                Acme
              </span>
            </div>
            <div className="grid gap-4 p-5">
              <div className="grid grid-cols-3 gap-3">
                {[64, 40, 52].map((width, index) => (
                  <div
                    key={width}
                    className="space-y-2 border p-3"
                    style={{ borderColor, borderRadius }}
                  >
                    <div
                      className="h-2 rounded-full opacity-40"
                      style={{
                        width: `${width}%`,
                        backgroundColor: mutedColor,
                      }}
                    />
                    <div
                      className="h-4 w-3/4 rounded-full"
                      style={{
                        backgroundColor: index === 0 ? accentColor : textColor,
                        opacity: index === 0 ? 1 : 0.8,
                      }}
                    />
                  </div>
                ))}
              </div>
              <div
                className="flex h-36 items-end gap-2 border p-4"
                style={{ borderColor, borderRadius }}
              >
                {[38, 52, 44, 66, 58, 74, 62, 88, 80, 96].map(
                  (height, index) => (
                    <div
                      key={index}
                      className="flex-1 rounded-t-[4px]"
                      style={{
                        height: `${height}%`,
                        backgroundColor: accentColor,
                        opacity: index === 9 ? 1 : 0.35 + index * 0.05,
                      }}
                    />
                  ),
                )}
              </div>
              {[80, 60].map((width) => (
                <div key={width} className="flex items-center gap-3">
                  <span
                    className="size-8 shrink-0 rounded-full opacity-25"
                    style={{ backgroundColor: accentColor }}
                  />
                  <span
                    className="h-2.5 rounded-full opacity-30"
                    style={{ width: `${width}%`, backgroundColor: mutedColor }}
                  />
                </div>
              ))}
            </div>
          </div>
        )}
      </div>
    </section>
  );
}
