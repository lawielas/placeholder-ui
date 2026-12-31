import { useId, type ComponentPropsWithoutRef } from "react";

import { Icon } from "../../shared/parts/icon";
import { safeHref } from "../../shared/parts/safe-href";

export type PricingCardConfig = {
  plan: string;
  text: string;
  badge: string;
  price: string;
  period: string;
  features: string[];
  missing: string[];
  buttonLabel: string;
  buttonHref: string;
  note: string;
  highlighted: boolean;
  width: number;
  surfaceColor: string;
  textColor: string;
  mutedColor: string;
  accentColor: string;
  onAccentColor: string;
  borderColor: string;
  borderRadius: number;
};

export const pricingCardDefaults: PricingCardConfig = {
  // @pui-defaults-start
  plan: "Team",
  text: "For groups who ship together.",
  badge: "Most popular",
  price: "$24",
  period: "per person, per month",
  features: ["Unlimited projects", "Shared brand kits", "Comments and approvals", "Answers within a day"],
  missing: ["Single sign-on"],
  buttonLabel: "Start free trial",
  buttonHref: "#",
  note: "14 days free. No card needed.",
  highlighted: true,
  width: 340,
  surfaceColor: "#FFFFFF",
  textColor: "#1C1917",
  mutedColor: "#57534E",
  accentColor: "#0F766E",
  onAccentColor: "#FFFFFF",
  borderColor: "#D6D3D1",
  borderRadius: 22,
  // @pui-defaults-end
};

type PricingCardProps = Partial<PricingCardConfig> & ComponentPropsWithoutRef<"article">;

/**
 * One plan and its price. What's included and what isn't are separate lists
 * with names, so the difference isn't only a gray cross.
 */
export function PricingCard({
  plan = pricingCardDefaults.plan,
  text = pricingCardDefaults.text,
  badge = pricingCardDefaults.badge,
  price = pricingCardDefaults.price,
  period = pricingCardDefaults.period,
  features = pricingCardDefaults.features,
  missing = pricingCardDefaults.missing,
  buttonLabel = pricingCardDefaults.buttonLabel,
  buttonHref = pricingCardDefaults.buttonHref,
  note = pricingCardDefaults.note,
  highlighted = pricingCardDefaults.highlighted,
  width = pricingCardDefaults.width,
  surfaceColor = pricingCardDefaults.surfaceColor,
  textColor = pricingCardDefaults.textColor,
  mutedColor = pricingCardDefaults.mutedColor,
  accentColor = pricingCardDefaults.accentColor,
  onAccentColor = pricingCardDefaults.onAccentColor,
  borderColor = pricingCardDefaults.borderColor,
  borderRadius = pricingCardDefaults.borderRadius,
  className = "",
  style,
  ...props
}: PricingCardProps) {
  const id = useId();
  const list = (items: string[], label: string, included: boolean) =>
    items.length > 0 && (
      <ul aria-label={label} className="flex flex-col gap-2.5 text-sm">
        {items.map((item, index) => (
          <li key={`${item}-${index}`} className="flex items-start gap-2.5" style={{ color: included ? undefined : mutedColor }}>
            <span className="mt-0.5" style={{ color: included ? accentColor : mutedColor }}>
              <Icon d={included ? "M20 6 9 17l-5-5" : "M5 12h14"} className="size-4" strokeWidth={2.5} />
            </span>
            {item}
          </li>
        ))}
      </ul>
    );

  return (
    <article
      {...props}
      aria-labelledby={`${id}-plan`}
      className={`flex w-full flex-col gap-6 border p-7 ${className}`}
      style={{
        maxWidth: width,
        backgroundColor: surfaceColor,
        color: textColor,
        borderColor: highlighted ? accentColor : borderColor,
        boxShadow: highlighted ? `inset 0 0 0 1px ${accentColor}` : undefined,
        borderRadius,
        ...style,
      }}
    >
      <div>
        <div className="flex flex-wrap items-center justify-between gap-2">
          <p id={`${id}-plan`} className="text-lg font-semibold">
            {plan}
          </p>
          {badge && (
            <span className="rounded-full px-2.5 py-1 text-xs font-semibold" style={{ backgroundColor: accentColor, color: onAccentColor }}>
              {badge}
            </span>
          )}
        </div>
        {text && (
          <p className="mt-1 text-sm" style={{ color: mutedColor }}>
            {text}
          </p>
        )}
      </div>
      <p className="flex flex-wrap items-baseline gap-x-2">
        <span className="text-5xl font-semibold tracking-tight tabular-nums">{price}</span>{" "}
        <span className="text-sm" style={{ color: mutedColor }}>
          {period}
        </span>
      </p>
      <div>
        <a
          href={safeHref(buttonHref)}
          aria-describedby={`${id}-plan`}
          className="flex min-h-12 items-center justify-center border px-5 font-semibold transition-[filter] hover:brightness-110 focus-visible:outline-2 focus-visible:outline-offset-2 motion-reduce:transition-none"
          style={{
            backgroundColor: highlighted ? accentColor : surfaceColor,
            color: highlighted ? onAccentColor : textColor,
            borderColor: highlighted ? accentColor : borderColor,
            borderRadius: Math.min(borderRadius, 14),
            outlineColor: accentColor,
          }}
        >
          {buttonLabel}
        </a>
        {note && (
          <p className="mt-2.5 text-center text-xs" style={{ color: mutedColor }}>
            {note}
          </p>
        )}
      </div>
      {list(features, `Included in ${plan}`, true)}
      {list(missing, `Not included in ${plan}`, false)}
    </article>
  );
}
