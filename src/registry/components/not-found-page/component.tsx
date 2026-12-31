import type { ComponentPropsWithoutRef } from "react";

import { BlockShell, type BlockHeadingLevel } from "../../shared/parts/block-layout";
import { Icon } from "../../shared/parts/icon";
import { safeHref } from "../../shared/parts/safe-href";

export type HelpfulLink = { icon: string; label: string; text: string; href: string };

export type NotFoundPageConfig = {
  code: string;
  title: string;
  text: string;
  showSearch: boolean;
  searchLabel: string;
  searchAction: string;
  links: HelpfulLink[];
  headingLevel: BlockHeadingLevel;
  backgroundColor: string;
  textColor: string;
  mutedColor: string;
  accentColor: string;
  accentTextColor: string;
  borderColor: string;
  borderRadius: number;
};

export const notFoundPageDefaults: NotFoundPageConfig = {
  // @pui-defaults-start
  code: "404",
  title: "We can't find that page",
  text: "The link may be old, or the address mistyped. These might help:",
  showSearch: true,
  searchLabel: "Search the site",
  searchAction: "/search",
  links: [
    {
      icon: "M15 21v-8a1 1 0 0 0-1-1h-4a1 1 0 0 0-1 1v8M3 10a2 2 0 0 1 .709-1.528l7-6a2 2 0 0 1 2.582 0l7 6A2 2 0 0 1 21 10v9a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z",
      label: "Home",
      text: "Start again from the front page",
      href: "/",
    },
    {
      icon: "M12 7v14M3 18a1 1 0 0 1-1-1V4a1 1 0 0 1 1-1h5a4 4 0 0 1 4 4 4 4 0 0 1 4-4h5a1 1 0 0 1 1 1v13a1 1 0 0 1-1 1h-6a3 3 0 0 0-3 3 3 3 0 0 0-3-3z",
      label: "Help",
      text: "Guides and answers",
      href: "/help",
    },
    {
      icon: "M22 7l-8.991 5.727a2 2 0 0 1-2.009 0L2 7M4 4h16a2 2 0 0 1 2 2v12a2 2 0 0 1-2 2H4a2 2 0 0 1-2-2V6a2 2 0 0 1 2-2Z",
      label: "Contact",
      text: "Tell us what you were looking for",
      href: "/contact",
    },
  ],
  headingLevel: "h1",
  backgroundColor: "#FFFFFF",
  textColor: "#1C1917",
  mutedColor: "#57534E",
  accentColor: "#6D28D9",
  accentTextColor: "#FFFFFF",
  borderColor: "#E7E5E4",
  borderRadius: 14,
  // @pui-defaults-end
};

type NotFoundPageProps = Partial<NotFoundPageConfig> & ComponentPropsWithoutRef<"section">;

/** A "not found" page that helps: plain words, a search that works without JavaScript, and good places to go. */
export function NotFoundPage({
  code = notFoundPageDefaults.code,
  title = notFoundPageDefaults.title,
  text = notFoundPageDefaults.text,
  showSearch = notFoundPageDefaults.showSearch,
  searchLabel = notFoundPageDefaults.searchLabel,
  searchAction = notFoundPageDefaults.searchAction,
  links = notFoundPageDefaults.links,
  headingLevel = notFoundPageDefaults.headingLevel,
  backgroundColor = notFoundPageDefaults.backgroundColor,
  textColor = notFoundPageDefaults.textColor,
  mutedColor = notFoundPageDefaults.mutedColor,
  accentColor = notFoundPageDefaults.accentColor,
  accentTextColor = notFoundPageDefaults.accentTextColor,
  borderColor = notFoundPageDefaults.borderColor,
  borderRadius = notFoundPageDefaults.borderRadius,
  ...props
}: NotFoundPageProps) {
  const Heading = headingLevel;
  return (
    <BlockShell {...props} narrow backgroundColor={backgroundColor} textColor={textColor} inner="flex flex-col gap-8">
      <div className="flex flex-col gap-3">
        {code && (
          <p className="text-7xl font-bold tracking-tighter tabular-nums @2xl:text-8xl" style={{ color: accentColor }}>
            {code}
          </p>
        )}
        <Heading className="text-3xl font-semibold tracking-tight text-balance [overflow-wrap:anywhere] @2xl:text-4xl">{title}</Heading>
        {text && (
          <p className="text-lg text-pretty" style={{ color: mutedColor }}>
            {text}
          </p>
        )}
      </div>

      {showSearch && (
        <form role="search" action={safeHref(searchAction)} className="flex flex-col gap-2.5 @md:flex-row">
          <input
            type="search"
            name="q"
            aria-label={searchLabel}
            placeholder={searchLabel}
            className="min-h-12 min-w-0 flex-1 border px-4 text-base placeholder:text-[inherit] placeholder:opacity-75 focus-visible:outline-2 focus-visible:outline-offset-1"
            style={{ backgroundColor, color: textColor, borderColor, borderRadius, outlineColor: accentColor }}
          />
          <button
            type="submit"
            className="min-h-12 cursor-pointer px-6 font-semibold transition-[filter] hover:brightness-110 focus-visible:outline-2 focus-visible:outline-offset-2 motion-reduce:transition-none"
            style={{ backgroundColor: accentColor, color: accentTextColor, borderRadius, outlineColor: accentColor }}
          >
            Search
          </button>
        </form>
      )}

      {links.length > 0 && (
        <ul className="border-t" style={{ borderColor }}>
          {links.map((link, index) => (
            <li key={`${link.label}-${index}`} className="border-b" style={{ borderColor }}>
              <a
                href={safeHref(link.href)}
                className="group flex items-center gap-4 rounded-sm py-4 focus-visible:outline-2 focus-visible:outline-offset-2"
                style={{ outlineColor: accentColor }}
              >
                <span style={{ color: accentColor }}>
                  <Icon d={link.icon} />
                </span>
                <span className="min-w-0 flex-1">
                  <span className="block font-semibold underline-offset-4 group-hover:underline">{link.label}</span>
                  {link.text && (
                    <span className="block text-sm" style={{ color: mutedColor }}>
                      {link.text}
                    </span>
                  )}
                </span>
                <span
                  className="transition-transform group-hover:translate-x-1 motion-reduce:transition-none"
                  style={{ color: mutedColor }}
                >
                  <Icon d="M5 12h14M12 5l7 7-7 7" className="size-4" />
                </span>
              </a>
            </li>
          ))}
        </ul>
      )}
    </BlockShell>
  );
}
