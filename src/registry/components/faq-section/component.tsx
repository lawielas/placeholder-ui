import type { ComponentPropsWithoutRef } from "react";

import {
  BlockShell,
  SectionHeader,
  type BlockHeadingLevel,
} from "../../shared/parts/block-layout";
import { safeHref } from "../../shared/parts/safe-href";

export type FaqItem = { question: string; answer: string };

export type FaqSectionConfig = {
  title: string;
  subtitle: string;
  items: FaqItem[];
  openFirst: boolean;
  layout: "split" | "stacked";
  contactText: string;
  contactLabel: string;
  contactHref: string;
  headingLevel: BlockHeadingLevel;
  backgroundColor: string;
  textColor: string;
  mutedColor: string;
  accentColor: string;
  borderColor: string;
  borderRadius: number;
};

export const faqSectionDefaults: FaqSectionConfig = {
  // @pui-defaults-start
  title: "Frequently asked questions",
  subtitle: "Everything you need to know before you start.",
  items: [
    {
      question: "Is there a free plan?",
      answer:
        "Yes. The Starter plan is free forever for up to three projects, with no credit card needed.",
    },
    {
      question: "Can I cancel anytime?",
      answer:
        "Of course. Cancel from your settings in two clicks and you won't be charged again.",
    },
    {
      question: "Do you offer discounts for nonprofits?",
      answer:
        "Yes, registered nonprofits and schools get 50% off any paid plan. Write to us to apply.",
    },
    {
      question: "Is my data secure?",
      answer:
        "Your data is encrypted in transit and at rest, and we never sell it or use it for advertising.",
    },
    {
      question: "Can I import from another tool?",
      answer:
        "Yes. Bring your work over from a CSV file or connect your old tool directly.",
    },
  ],
  openFirst: true,
  layout: "split",
  contactText: "Still have questions?",
  contactLabel: "Talk to our team",
  contactHref: "#",
  headingLevel: "h2",
  backgroundColor: "#FFFFFF",
  textColor: "#1C1917",
  mutedColor: "#57534E",
  accentColor: "#6D28D9",
  borderColor: "#E7E5E4",
  borderRadius: 12,
  // @pui-defaults-end
};

type FaqSectionProps = Partial<FaqSectionConfig> &
  ComponentPropsWithoutRef<"section">;

/**
 * A frequently-asked-questions section built on native <details> and
 * <summary>: keyboard and screen reader support come from the browser, it
 * needs no JavaScript, and find-in-page reaches closed answers where
 * browsers support it.
 */
export function FaqSection({
  title = faqSectionDefaults.title,
  subtitle = faqSectionDefaults.subtitle,
  items = faqSectionDefaults.items,
  openFirst = faqSectionDefaults.openFirst,
  layout = faqSectionDefaults.layout,
  contactText = faqSectionDefaults.contactText,
  contactLabel = faqSectionDefaults.contactLabel,
  contactHref = faqSectionDefaults.contactHref,
  headingLevel = faqSectionDefaults.headingLevel,
  backgroundColor = faqSectionDefaults.backgroundColor,
  textColor = faqSectionDefaults.textColor,
  mutedColor = faqSectionDefaults.mutedColor,
  accentColor = faqSectionDefaults.accentColor,
  borderColor = faqSectionDefaults.borderColor,
  borderRadius = faqSectionDefaults.borderRadius,
  ...props
}: FaqSectionProps) {
  const list = items.filter(
    (item) => item.question.trim() && item.answer.trim(),
  );
  const split = layout === "split";

  return (
    <BlockShell
      {...props}
      backgroundColor={backgroundColor}
      textColor={textColor}
      narrow={!split}
      inner={`grid gap-10 ${split ? "@4xl:grid-cols-[1fr_1.6fr] @4xl:gap-16" : ""}`}
    >
      <SectionHeader
        level={headingLevel}
        title={title}
        subtitle={subtitle}
        mutedColor={mutedColor}
        align={split ? "start" : "center"}
      >
        {contactLabel && split && (
          <p className="text-sm" style={{ color: mutedColor }}>
            {contactText}{" "}
            <a
              href={safeHref(contactHref)}
              className="font-semibold underline underline-offset-4"
              style={{ color: accentColor }}
            >
              {contactLabel}
            </a>
          </p>
        )}
      </SectionHeader>

      <div className="flex flex-col gap-3">
        {list.map((item, index) => (
          <details
            key={`${item.question}-${index}`}
            open={openFirst && index === 0}
            className="group border"
            style={{ borderColor, borderRadius }}
          >
            <summary
              className="flex cursor-pointer list-none items-center justify-between gap-4 px-5 py-4 focus-visible:outline-2 focus-visible:outline-offset-2 [&::-webkit-details-marker]:hidden"
              style={{ borderRadius, outlineColor: accentColor }}
            >
              {/* Plain text: a summary acts as a button, and headings inside buttons lose their meaning. */}
              <span className="text-base font-semibold">{item.question}</span>
              <svg
                viewBox="0 0 20 20"
                width="18"
                height="18"
                aria-hidden="true"
                className="shrink-0 transition-transform duration-200 group-open:rotate-45 motion-reduce:transition-none"
                fill="none"
                stroke={accentColor}
                strokeWidth="2"
                strokeLinecap="round"
              >
                <path d="M10 4v12M4 10h12" />
              </svg>
            </summary>
            <p
              className="px-5 pb-5 text-sm leading-relaxed"
              style={{ color: mutedColor }}
            >
              {item.answer}
            </p>
          </details>
        ))}

        {contactLabel && !split && (
          <p className="mt-4 text-center text-sm" style={{ color: mutedColor }}>
            {contactText}{" "}
            <a
              href={safeHref(contactHref)}
              className="font-semibold underline underline-offset-4"
              style={{ color: accentColor }}
            >
              {contactLabel}
            </a>
          </p>
        )}
      </div>
    </BlockShell>
  );
}
