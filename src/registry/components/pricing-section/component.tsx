"use client";

import { useState, type ComponentPropsWithoutRef } from "react";

export type PricingSectionConfig = {
  title: string;
  subtitle: string;
  plans: string;
  featured: number;
  featuredLabel: string;
  currency: string;
  showBillingToggle: boolean;
  yearlyDiscount: number;
  ctaHref: string;
  footnote: string;
  headingLevel: "h1" | "h2";
  backgroundColor: string;
  textColor: string;
  mutedColor: string;
  accentColor: string;
  accentTextColor: string;
  borderColor: string;
  borderRadius: number;
};

export const pricingSectionDefaults: PricingSectionConfig = {
  // @pui-defaults-start
  title: "Simple pricing that grows with you",
  subtitle: "Start free. Upgrade when your team needs more.",
  plans:
    "Starter | 0 | For side projects and trying things out | 3 projects; Community support; Basic analytics | Start for free\nPro | 24 | For growing teams shipping every week | Unlimited projects; Priority support; Advanced analytics; Custom domains | Start free trial\nEnterprise | 79 | For organizations with extra needs | Everything in Pro; SSO and audit logs; Dedicated success manager; 99.9% uptime SLA | Contact sales",
  featured: 2,
  featuredLabel: "Most popular",
  currency: "$",
  showBillingToggle: true,
  yearlyDiscount: 20,
  ctaHref: "#",
  footnote: "Prices in USD. Cancel anytime.",
  headingLevel: "h2",
  backgroundColor: "#FFFFFF",
  textColor: "#1C1917",
  mutedColor: "#57534E",
  accentColor: "#6D28D9",
  accentTextColor: "#FFFFFF",
  borderColor: "#E7E5E4",
  borderRadius: 16,
  // @pui-defaults-end
};

type Plan = { name: string; price: number; description: string; features: string[]; cta: string };

function parsePlans(text: string): Plan[] {
  return text
    .split("\n")
    .map((line) => line.split("|").map((part) => part.trim()))
    .filter(([name, price]) => name && /^\d+(\.\d+)?$/.test(price ?? ""))
    .slice(0, 3)
    .map(([name, price, description = "", features = "", cta = "Get started"]) => ({
      name,
      price: Number(price),
      description,
      features: features.split(";").map((feature) => feature.trim()).filter(Boolean),
      cta: cta || "Get started",
    }));
}

const formatPrice = (value: number) => (Number.isInteger(value) ? String(value) : value.toFixed(2));

type PricingSectionProps = Partial<PricingSectionConfig> & ComponentPropsWithoutRef<"section">;

/**
 * A pricing section: up to three plans with features and a call to action,
 * an optional featured plan, and an optional monthly/yearly switch that
 * applies a yearly discount. It lays out by its own width.
 */
export function PricingSection({
  title = pricingSectionDefaults.title,
  subtitle = pricingSectionDefaults.subtitle,
  plans = pricingSectionDefaults.plans,
  featured = pricingSectionDefaults.featured,
  featuredLabel = pricingSectionDefaults.featuredLabel,
  currency = pricingSectionDefaults.currency,
  showBillingToggle = pricingSectionDefaults.showBillingToggle,
  yearlyDiscount = pricingSectionDefaults.yearlyDiscount,
  ctaHref = pricingSectionDefaults.ctaHref,
  footnote = pricingSectionDefaults.footnote,
  headingLevel = pricingSectionDefaults.headingLevel,
  backgroundColor = pricingSectionDefaults.backgroundColor,
  textColor = pricingSectionDefaults.textColor,
  mutedColor = pricingSectionDefaults.mutedColor,
  accentColor = pricingSectionDefaults.accentColor,
  accentTextColor = pricingSectionDefaults.accentTextColor,
  borderColor = pricingSectionDefaults.borderColor,
  borderRadius = pricingSectionDefaults.borderRadius,
  className = "",
  style,
  ...props
}: PricingSectionProps) {
  const [yearly, setYearly] = useState(false);
  const Heading = headingLevel;
  const PlanHeading = headingLevel === "h1" ? "h2" : "h3";
  const list = parsePlans(plans);
  const billedYearly = showBillingToggle && yearly;
  // Side by side when there's room; stacked plans keep a readable width.
  const columns =
    list.length === 3
      ? "max-w-md @4xl:max-w-none @4xl:grid-cols-3"
      : list.length === 2
        ? "max-w-md @3xl:max-w-4xl @3xl:grid-cols-2"
        : "max-w-md";

  return (
    <section
      {...props}
      className={`@container w-full ${className}`}
      style={{ backgroundColor, color: textColor, ...style }}
    >
      <div className="mx-auto flex max-w-6xl flex-col items-center gap-10 px-6 py-16 @3xl:px-10 @3xl:py-20">
        <header className="flex max-w-2xl flex-col items-center gap-4 text-center">
          <Heading className="text-3xl font-semibold tracking-tight text-balance @2xl:text-4xl">{title}</Heading>
          {subtitle && (
            <p className="text-lg text-pretty" style={{ color: mutedColor }}>
              {subtitle}
            </p>
          )}
        </header>

        {showBillingToggle && (
          <div role="group" aria-label="Billing period" className="inline-flex items-center gap-1 border p-1" style={{ borderColor, borderRadius: 999 }}>
            {([false, true] as const).map((option) => {
              const active = yearly === option;
              return (
                <button
                  key={String(option)}
                  type="button"
                  aria-pressed={active}
                  onClick={() => setYearly(option)}
                  className="inline-flex min-h-9 items-center gap-2 px-4 text-sm font-semibold transition-colors focus-visible:outline-2 focus-visible:outline-offset-2"
                  style={{
                    borderRadius: 999,
                    backgroundColor: active ? accentColor : "transparent",
                    color: active ? accentTextColor : textColor,
                    outlineColor: accentColor,
                  }}
                >
                  {option ? "Yearly" : "Monthly"}
                  {option && yearlyDiscount > 0 && (
                    <span className="text-xs font-medium" style={{ opacity: 0.85 }}>
                      Save {yearlyDiscount}%
                    </span>
                  )}
                </button>
              );
            })}
          </div>
        )}

        <ul className={`mx-auto grid w-full items-stretch gap-5 ${columns}`}>
          {list.map((plan, index) => {
            const isFeatured = featured === index + 1;
            const price = billedYearly ? plan.price * (1 - yearlyDiscount / 100) : plan.price;
            return (
              <li
                key={`${plan.name}-${index}`}
                className="relative flex flex-col gap-6 border p-6 @3xl:p-8"
                style={{
                  borderColor: isFeatured ? accentColor : borderColor,
                  borderWidth: isFeatured ? 2 : 1,
                  borderRadius,
                  boxShadow: isFeatured ? `0 20px 40px -24px ${accentColor}80` : undefined,
                }}
              >
                <div className="flex flex-col gap-2">
                  <div className="flex items-center justify-between gap-3">
                    <PlanHeading className="text-lg font-semibold">{plan.name}</PlanHeading>
                    {isFeatured && featuredLabel && (
                      <span
                        className="px-2.5 py-0.5 text-xs font-semibold"
                        style={{ backgroundColor: accentColor, color: accentTextColor, borderRadius: 999 }}
                      >
                        {featuredLabel}
                      </span>
                    )}
                  </div>
                  {plan.description && (
                    <p className="text-sm" style={{ color: mutedColor }}>
                      {plan.description}
                    </p>
                  )}
                </div>

                <p className="flex items-baseline gap-1">
                  <span className="text-4xl font-semibold tracking-tight tabular-nums">
                    {currency}
                    {formatPrice(price)}
                  </span>
                  <span className="text-sm" style={{ color: mutedColor }}>
                    per month{billedYearly && plan.price > 0 ? ", billed yearly" : ""}
                  </span>
                </p>

                <a
                  href={ctaHref}
                  className="inline-flex min-h-11 items-center justify-center border px-5 text-sm font-semibold transition-[filter] hover:brightness-110 focus-visible:outline-2 focus-visible:outline-offset-2"
                  style={
                    isFeatured
                      ? { backgroundColor: accentColor, borderColor: accentColor, color: accentTextColor, borderRadius: Math.min(borderRadius, 12), outlineColor: accentColor }
                      : { borderColor, color: textColor, borderRadius: Math.min(borderRadius, 12), outlineColor: accentColor }
                  }
                >
                  {plan.cta}
                  <span className="sr-only">, {plan.name} plan</span>
                </a>

                {plan.features.length > 0 && (
                  <ul className="flex flex-col gap-3 text-sm" aria-label={`${plan.name} includes`}>
                    {plan.features.map((feature) => (
                      <li key={feature} className="flex items-start gap-2.5">
                        <svg viewBox="0 0 20 20" width="18" height="18" aria-hidden="true" className="mt-px shrink-0" fill="none" stroke={accentColor} strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
                          <path d="m5 10.5 3.2 3.2L15 7" />
                        </svg>
                        {feature}
                      </li>
                    ))}
                  </ul>
                )}
              </li>
            );
          })}
        </ul>

        {footnote && (
          <p className="text-sm" style={{ color: mutedColor }}>
            {footnote}
          </p>
        )}
      </div>
    </section>
  );
}
