import type { ComponentPropsWithoutRef } from "react";

import { BlockShell, SectionHeader, subHeading, type BlockHeadingLevel } from "../../shared/parts/block-layout";
import { Icon } from "../../shared/parts/icon";

export type Feature = {
  /** One SVG path on a 24×24 grid (Lucide, ISC license). */
  icon: string;
  title: string;
  description: string;
};

export type FeatureGridConfig = {
  eyebrow: string;
  title: string;
  subtitle: string;
  features: Feature[];
  columns: "2" | "3";
  variant: "cards" | "plain";
  headingLevel: BlockHeadingLevel;
  backgroundColor: string;
  textColor: string;
  mutedColor: string;
  accentColor: string;
  borderColor: string;
  borderRadius: number;
};

export const featureGridDefaults: FeatureGridConfig = {
  // @pui-defaults-start
  eyebrow: "Why teams switch",
  title: "Everything you need, nothing you don't",
  subtitle: "Thoughtful defaults, so you spend your time on the product instead of the plumbing.",
  features: [
    { icon: "M15.914 4a1.5 1.5 0 0 0-2.474-1.561l-9 9A1.5 1.5 0 0 0 5.5 14h4.002a.5.5 0 0 1 .471.666L8.086 20a1.5 1.5 0 0 0 2.475 1.56l9-9A1.5 1.5 0 0 0 18.5 10h-3.997a.5.5 0 0 1-.472-.667z", title: "Fast by default", description: "Pages load in a blink, with nothing extra shipped to the browser." },
    { icon: "M20 13c0 5-3.5 7.5-7.66 8.95a1 1 0 0 1-.67-.01C7.5 20.5 4 18 4 13V6a1 1 0 0 1 1-1c2 0 4.5-1.2 6.24-2.72a1.17 1.17 0 0 1 1.52 0C14.51 3.81 17 5 19 5a1 1 0 0 1 1 1zM9 12l2 2 4-4", title: "Secure", description: "Every request is checked, and secrets never leave the server." },
    { icon: "M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2M16 3.128a4 4 0 0 1 0 7.744M22 21v-2a4 4 0 0 0-3-3.87M5 7a4 4 0 1 0 8 0a4 4 0 1 0 -8 0Z", title: "Built for teams", description: "Invite teammates, share work and review changes together." },
    { icon: "M3 3v16a2 2 0 0 0 2 2h16M18 17V9M13 17V5M8 17v-3", title: "Insightful", description: "See what's working with clear, honest numbers." },
    { icon: "M2 12a10 10 0 1 0 20 0a10 10 0 1 0 -20 0ZM12 2a14.5 14.5 0 0 0 0 20 14.5 14.5 0 0 0 0-20M2 12h20", title: "Global", description: "Served close to your users, wherever they are." },
    { icon: "M16 18l6-6-6-6M8 6l-6 6 6 6", title: "Yours to change", description: "Plain code you can read, copy and adapt." },
  ],
  columns: "3",
  variant: "cards",
  headingLevel: "h2",
  backgroundColor: "#FFFFFF",
  textColor: "#1C1917",
  mutedColor: "#57534E",
  accentColor: "#6D28D9",
  borderColor: "#E7E5E4",
  borderRadius: 16,
  // @pui-defaults-end
};

type FeatureGridProps = Partial<FeatureGridConfig> & ComponentPropsWithoutRef<"section">;

/**
 * A feature section: an optional eyebrow, a title and a grid of features,
 * each with an icon, a title and a short description. It lays out by its
 * own width (container queries).
 */
export function FeatureGrid({
  eyebrow = featureGridDefaults.eyebrow,
  title = featureGridDefaults.title,
  subtitle = featureGridDefaults.subtitle,
  features = featureGridDefaults.features,
  columns = featureGridDefaults.columns,
  variant = featureGridDefaults.variant,
  headingLevel = featureGridDefaults.headingLevel,
  backgroundColor = featureGridDefaults.backgroundColor,
  textColor = featureGridDefaults.textColor,
  mutedColor = featureGridDefaults.mutedColor,
  accentColor = featureGridDefaults.accentColor,
  borderColor = featureGridDefaults.borderColor,
  borderRadius = featureGridDefaults.borderRadius,
  ...props
}: FeatureGridProps) {
  const ItemHeading = subHeading(headingLevel);
  const items = features.filter((feature) => feature.title.trim());
  const cards = variant === "cards";

  return (
    <BlockShell {...props} backgroundColor={backgroundColor} textColor={textColor} inner="flex flex-col gap-12">
      <SectionHeader level={headingLevel} eyebrow={eyebrow} title={title} subtitle={subtitle} accentColor={accentColor} mutedColor={mutedColor} />

      <ul className={`grid gap-5 @xl:grid-cols-2 ${columns === "3" ? "@4xl:grid-cols-3" : ""} ${cards ? "" : "gap-y-10"}`}>
        {items.map((item, index) => (
          <li
            key={`${item.title}-${index}`}
            className={`flex flex-col gap-3 ${cards ? "border p-6" : ""}`}
            style={cards ? { borderColor, borderRadius } : undefined}
          >
            <span
              className="grid size-11 place-items-center"
              style={{ backgroundColor: `${accentColor}1A`, borderRadius: Math.min(borderRadius, 12), color: accentColor }}
            >
              <Icon d={item.icon} className="size-[22px]" strokeWidth={1.8} />
            </span>
            <ItemHeading className="text-base font-semibold">{item.title}</ItemHeading>
            {item.description && (
              <p className="text-sm leading-relaxed" style={{ color: mutedColor }}>
                {item.description}
              </p>
            )}
          </li>
        ))}
      </ul>
    </BlockShell>
  );
}
