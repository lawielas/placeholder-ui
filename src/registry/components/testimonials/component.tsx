import type { ComponentPropsWithoutRef } from "react";

import {
  BlockShell,
  SectionHeader,
  type BlockHeadingLevel,
} from "../../shared/parts/block-layout";

export type Testimonial = { quote: string; name: string; role: string };

export type TestimonialsConfig = {
  title: string;
  subtitle: string;
  quotes: Testimonial[];
  featuredFirst: boolean;
  headingLevel: BlockHeadingLevel;
  backgroundColor: string;
  textColor: string;
  mutedColor: string;
  accentColor: string;
  borderColor: string;
  borderRadius: number;
};

export const testimonialsDefaults: TestimonialsConfig = {
  // @pui-defaults-start
  title: "Loved by teams who ship",
  subtitle:
    "Don't take our word for it. Here's what people say after the first month.",
  quotes: [
    {
      quote:
        "We replaced three tools with this and our weekly planning went from an hour to fifteen minutes. The team actually enjoys it.",
      name: "Maya Chen",
      role: "Head of Product, Lumen",
    },
    {
      quote: "Setup took an afternoon.",
      name: "Daniel Okafor",
      role: "CTO, Fieldnote",
    },
    {
      quote:
        "The accessibility work is the best I've seen. Our audit came back clean for the first time.",
      name: "Priya Raman",
      role: "Design Lead, Northwind",
    },
    {
      quote: "It feels fast in a way most software doesn't anymore.",
      name: "Tom Becker",
      role: "Founder, Quietly",
    },
    {
      quote: "Support answered in minutes, every time.",
      name: "Sofia Alvarez",
      role: "Operations, Parcel",
    },
  ],
  featuredFirst: true,
  headingLevel: "h2",
  backgroundColor: "#FAFAF9",
  textColor: "#1C1917",
  mutedColor: "#57534E",
  accentColor: "#6D28D9",
  borderColor: "#E7E5E4",
  borderRadius: 16,
  // @pui-defaults-end
};

const initials = (name: string) =>
  name
    .split(/\s+/)
    .map((word) => word[0])
    .join("")
    .slice(0, 2)
    .toUpperCase();

type TestimonialsProps = Partial<TestimonialsConfig> &
  ComponentPropsWithoutRef<"section">;

/**
 * A testimonials section: quotes in a masonry-style grid, each marked up as
 * a figure with a blockquote and a caption naming who said it. The first
 * quote can be featured larger.
 */
export function Testimonials({
  title = testimonialsDefaults.title,
  subtitle = testimonialsDefaults.subtitle,
  quotes = testimonialsDefaults.quotes,
  featuredFirst = testimonialsDefaults.featuredFirst,
  headingLevel = testimonialsDefaults.headingLevel,
  backgroundColor = testimonialsDefaults.backgroundColor,
  textColor = testimonialsDefaults.textColor,
  mutedColor = testimonialsDefaults.mutedColor,
  accentColor = testimonialsDefaults.accentColor,
  borderColor = testimonialsDefaults.borderColor,
  borderRadius = testimonialsDefaults.borderRadius,
  ...props
}: TestimonialsProps) {
  const items = quotes.filter((item) => item.quote.trim() && item.name.trim());

  return (
    <BlockShell
      {...props}
      backgroundColor={backgroundColor}
      textColor={textColor}
      inner="flex flex-col gap-12"
    >
      <SectionHeader
        level={headingLevel}
        title={title}
        subtitle={subtitle}
        mutedColor={mutedColor}
        align="center"
      />

      <ul className="columns-1 gap-5 @2xl:columns-2 @4xl:columns-3">
        {items.map((item, index) => {
          const featured = featuredFirst && index === 0;
          return (
            <li
              key={`${item.name}-${index}`}
              className="mb-5 break-inside-avoid"
            >
              <figure
                className="m-0 flex flex-col gap-5 border p-6"
                style={{
                  borderColor: featured ? accentColor : borderColor,
                  borderRadius,
                  backgroundColor: featured
                    ? `${accentColor}0D`
                    : "transparent",
                }}
              >
                <svg
                  viewBox="0 0 32 24"
                  width="28"
                  height="21"
                  aria-hidden="true"
                  fill={accentColor}
                >
                  <path d="M0 24V14C0 6 4.5 1.3 12 0l1.4 3.6C9 5 7 8 7 12h6v12H0zm19 0V14c0-8 4.5-12.7 12-14l1 3.6C27.5 5 26 8 26 12h6v12H19z" />
                </svg>
                <blockquote
                  className={`m-0 leading-relaxed text-pretty ${featured ? "text-xl font-medium @4xl:text-2xl" : "text-base"}`}
                >
                  <p>{item.quote}</p>
                </blockquote>
                <figcaption className="flex items-center gap-3">
                  <span
                    aria-hidden="true"
                    className="grid size-10 shrink-0 place-items-center rounded-full text-sm font-semibold"
                    style={{
                      backgroundColor: `${accentColor}1F`,
                      color: textColor,
                    }}
                  >
                    {initials(item.name)}
                  </span>
                  <span className="text-sm">
                    <span className="block font-semibold">{item.name}</span>
                    {item.role && (
                      <span className="block" style={{ color: mutedColor }}>
                        {item.role}
                      </span>
                    )}
                  </span>
                </figcaption>
              </figure>
            </li>
          );
        })}
      </ul>
    </BlockShell>
  );
}
