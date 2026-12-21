import type { ComponentPropsWithoutRef } from "react";

import { BrandMark } from "../../shared/parts/brand-mark";
import { safeHref } from "../../shared/parts/safe-href";

export type FooterLink = { label: string; href: string };

export type FooterColumn = { heading: string; links: FooterLink[] };

export type SiteFooterConfig = {
  brandName: string;
  /** Your logo as an image URL or data URL; empty shows the sample mark. */
  logo: string;
  tagline: string;
  columns: FooterColumn[];
  bottomLinks: FooterLink[];
  copyright: string;
  headingLevel: "h2" | "h3";
  backgroundColor: string;
  textColor: string;
  mutedColor: string;
  accentColor: string;
  borderColor: string;
};

export const siteFooterDefaults: SiteFooterConfig = {
  // @pui-defaults-start
  brandName: "Acme",
  logo: "",
  tagline: "Tools for teams who care about the details.",
  columns: [
    {
      heading: "Product",
      links: [
        { label: "Features", href: "/features" },
        { label: "Pricing", href: "/pricing" },
        { label: "Changelog", href: "/changelog" },
        { label: "Roadmap", href: "/roadmap" },
      ],
    },
    {
      heading: "Company",
      links: [
        { label: "About", href: "/about" },
        { label: "Careers", href: "/careers" },
        { label: "Blog", href: "/blog" },
      ],
    },
    {
      heading: "Resources",
      links: [
        { label: "Docs", href: "/docs" },
        { label: "Guides", href: "/guides" },
        { label: "Support", href: "mailto:support@example.com" },
      ],
    },
  ],
  bottomLinks: [
    { label: "Privacy", href: "/privacy" },
    { label: "Terms", href: "/terms" },
    { label: "Accessibility", href: "/accessibility" },
  ],
  copyright: "© 2026 Acme, Inc. All rights reserved.",
  headingLevel: "h2",
  backgroundColor: "#FAFAF9",
  textColor: "#1C1917",
  mutedColor: "#57534E",
  accentColor: "#6D28D9",
  borderColor: "#E7E5E4",
  // @pui-defaults-end
};

type SiteFooterProps = Partial<SiteFooterConfig> &
  ComponentPropsWithoutRef<"footer">;

const linkClass =
  "rounded-sm underline-offset-4 hover:underline focus-visible:outline-2 focus-visible:outline-offset-2";

/**
 * A site footer: brand and tagline, up to four columns of links (each a
 * labelled navigation region), and a bottom row with legal links and the
 * copyright. Links that aren't web, mail, path or anchor links become "#".
 * It lays out by its own width.
 */
export function SiteFooter({
  brandName = siteFooterDefaults.brandName,
  logo = siteFooterDefaults.logo,
  tagline = siteFooterDefaults.tagline,
  columns = siteFooterDefaults.columns,
  bottomLinks = siteFooterDefaults.bottomLinks,
  copyright = siteFooterDefaults.copyright,
  headingLevel: Heading = siteFooterDefaults.headingLevel,
  backgroundColor = siteFooterDefaults.backgroundColor,
  textColor = siteFooterDefaults.textColor,
  mutedColor = siteFooterDefaults.mutedColor,
  accentColor = siteFooterDefaults.accentColor,
  borderColor = siteFooterDefaults.borderColor,
  className = "",
  style,
  ...props
}: SiteFooterProps) {
  const groups = columns
    .map((column) => ({
      heading: column.heading.trim(),
      links: column.links.filter((link) => link.label.trim()),
    }))
    .filter((column) => column.heading && column.links.length > 0)
    .slice(0, 4);
  const legal = bottomLinks.filter((link) => link.label.trim());

  const renderLink = (item: FooterLink, index: number) => (
    <li key={`${item.label}-${index}`}>
      <a
        href={safeHref(item.href)}
        className={linkClass}
        style={{ color: mutedColor, outlineColor: accentColor }}
      >
        {item.label}
      </a>
    </li>
  );

  return (
    <footer
      {...props}
      className={`@container w-full border-t ${className}`}
      style={{ backgroundColor, color: textColor, borderColor, ...style }}
    >
      <div className="mx-auto flex max-w-6xl flex-col gap-12 px-6 py-14 @3xl:px-10">
        <div className="grid gap-10 @3xl:grid-cols-[1.3fr_2fr]">
          <div className="flex max-w-xs flex-col gap-3">
            <p className="flex items-center gap-2.5 text-lg font-semibold">
              <BrandMark
                color={backgroundColor}
                src={logo}
                name={brandName}
                accentColor={accentColor}
              />
              {brandName}
            </p>
            {tagline && (
              <p
                className="text-sm leading-relaxed"
                style={{ color: mutedColor }}
              >
                {tagline}
              </p>
            )}
          </div>

          <div className="grid grid-cols-2 gap-8 @xl:grid-cols-3">
            {groups.map((group, index) => (
              <nav key={`${group.heading}-${index}`} aria-label={group.heading}>
                <Heading className="text-sm font-semibold">
                  {group.heading}
                </Heading>
                <ul className="mt-4 flex flex-col gap-3 text-sm">
                  {group.links.map(renderLink)}
                </ul>
              </nav>
            ))}
          </div>
        </div>

        <div
          className="flex flex-col-reverse gap-4 border-t pt-8 text-sm @2xl:flex-row @2xl:items-center @2xl:justify-between"
          style={{ borderColor }}
        >
          {copyright && <p style={{ color: mutedColor }}>{copyright}</p>}
          {legal.length > 0 && (
            <nav aria-label="Legal">
              <ul className="flex flex-wrap gap-x-6 gap-y-2">
                {legal.map(renderLink)}
              </ul>
            </nav>
          )}
        </div>
      </div>
    </footer>
  );
}
