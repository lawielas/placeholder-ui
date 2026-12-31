import type { ComponentPropsWithoutRef } from "react";

import { BlockShell, type BlockHeadingLevel } from "../../shared/parts/block-layout";
import { safeHref } from "../../shared/parts/safe-href";

export type CtaBannerConfig = {
  title: string;
  text: string;
  primaryLabel: string;
  primaryHref: string;
  secondaryLabel: string;
  secondaryHref: string;
  look: "solid" | "gradient" | "outline";
  align: "center" | "split";
  headingLevel: BlockHeadingLevel;
  backgroundColor: string;
  textColor: string;
  mutedColor: string;
  accentColor: string;
  accentTextColor: string;
  borderColor: string;
  borderRadius: number;
};

export const ctaBannerDefaults: CtaBannerConfig = {
  // @pui-defaults-start
  title: "Your next project starts here",
  text: "Copy a component, make it yours and ship it this afternoon.",
  primaryLabel: "Browse components",
  primaryHref: "#",
  secondaryLabel: "Read the docs",
  secondaryHref: "#",
  look: "solid",
  align: "center",
  headingLevel: "h2",
  backgroundColor: "#FFFFFF",
  textColor: "#1C1917",
  mutedColor: "#57534E",
  accentColor: "#4338CA",
  accentTextColor: "#FFFFFF",
  borderColor: "#E7E5E4",
  borderRadius: 24,
  // @pui-defaults-end
};

type CtaBannerProps = Partial<CtaBannerConfig> & ComponentPropsWithoutRef<"section">;

/** A closing call to action: one line of why, one main button and an optional second one. */
export function CtaBanner({
  title = ctaBannerDefaults.title,
  text = ctaBannerDefaults.text,
  primaryLabel = ctaBannerDefaults.primaryLabel,
  primaryHref = ctaBannerDefaults.primaryHref,
  secondaryLabel = ctaBannerDefaults.secondaryLabel,
  secondaryHref = ctaBannerDefaults.secondaryHref,
  look = ctaBannerDefaults.look,
  align = ctaBannerDefaults.align,
  headingLevel = ctaBannerDefaults.headingLevel,
  backgroundColor = ctaBannerDefaults.backgroundColor,
  textColor = ctaBannerDefaults.textColor,
  mutedColor = ctaBannerDefaults.mutedColor,
  accentColor = ctaBannerDefaults.accentColor,
  accentTextColor = ctaBannerDefaults.accentTextColor,
  borderColor = ctaBannerDefaults.borderColor,
  borderRadius = ctaBannerDefaults.borderRadius,
  ...props
}: CtaBannerProps) {
  const Heading = headingLevel;
  const filled = look !== "outline";
  const split = align === "split";
  const button =
    "inline-flex min-h-12 items-center justify-center px-6 text-base font-semibold transition-[filter,transform] hover:brightness-95 focus-visible:outline-2 focus-visible:outline-offset-3 active:scale-[0.98] motion-reduce:transition-none";
  const shape = { borderRadius: Math.min(borderRadius, 14), outlineColor: filled ? accentTextColor : accentColor };

  return (
    <BlockShell {...props} backgroundColor={backgroundColor} textColor={textColor}>
      <div
        className={`relative isolate flex flex-col gap-8 overflow-hidden border px-6 py-12 @3xl:px-12 @3xl:py-16 ${split ? "@3xl:flex-row @3xl:items-center @3xl:justify-between" : "items-center text-center"}`}
        style={{
          borderRadius,
          borderColor: filled ? accentColor : borderColor,
          backgroundColor: filled ? accentColor : undefined,
          color: filled ? accentTextColor : undefined,
        }}
      >
        {look === "gradient" && (
          // Rings, not a color wash: the text keeps the contrast you set.
          <svg
            aria-hidden="true"
            viewBox="0 0 400 400"
            fill="none"
            stroke={accentTextColor}
            className="absolute -top-40 -right-32 -z-10 size-[34rem] opacity-15"
          >
            {[60, 100, 140, 180].map((r) => (
              <circle key={r} cx="200" cy="200" r={r} strokeWidth="1.5" />
            ))}
          </svg>
        )}
        <div className="flex max-w-2xl flex-col gap-3">
          <Heading className="text-3xl font-semibold tracking-tight text-balance @2xl:text-4xl">{title}</Heading>
          {text && (
            <p className="text-lg text-pretty" style={{ color: filled ? undefined : mutedColor }}>
              {text}
            </p>
          )}
        </div>
        <div className={`flex shrink-0 flex-wrap gap-3 ${split ? "" : "justify-center"}`}>
          <a
            href={safeHref(primaryHref)}
            className={button}
            style={{ ...shape, backgroundColor: filled ? accentTextColor : accentColor, color: filled ? accentColor : accentTextColor }}
          >
            {primaryLabel}
          </a>
          {secondaryLabel && (
            <a
              href={safeHref(secondaryHref)}
              className={`${button} border`}
              style={{
                ...shape,
                borderColor: filled ? accentTextColor : borderColor,
                backgroundColor: filled ? accentColor : backgroundColor,
              }}
            >
              {secondaryLabel}
            </a>
          )}
        </div>
      </div>
    </BlockShell>
  );
}
