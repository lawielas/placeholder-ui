import Link from "next/link";

import { Logo } from "@/components/common/logo";
import { SiteSearch } from "@/components/search/site-search";
import { siteConfig } from "@/config/site";

import { MobileMenu } from "./mobile-menu";
import { NavLink } from "./nav-link";
import { siteLinks } from "./site-links";
import { ThemeSwitch } from "./theme-switch";

export function SiteHeader() {
  return (
    <header className="sticky top-0 z-40 border-b border-line/80 bg-canvas/80 backdrop-blur-md">
      <div className="relative mx-auto flex h-16 w-full max-w-7xl items-center justify-between gap-2 px-4 sm:px-6">
        <Link
          href="/"
          aria-label={`${siteConfig.name} home`}
          className="min-w-0 rounded-md"
        >
          <Logo />
        </Link>

        <div className="flex items-center gap-1">
          {/* Wide screens: inline links. Small screens: the menu below. */}
          <nav
            aria-label="Main"
            className="hidden items-center gap-1 text-sm lg:flex"
          >
            {siteLinks.map((link) => {
              const className = link.primary
                ? "ml-2 rounded-lg bg-ink px-3.5 py-2 font-medium text-on-ink transition-colors hover:bg-ink-soft"
                : "rounded-md px-3 py-2 font-medium text-ink-soft transition-colors hover:bg-line/60 hover:text-ink aria-[current]:bg-line/60 aria-[current]:text-ink";
              return link.external ? (
                <a
                  key={link.href}
                  href={link.href}
                  target="_blank"
                  rel="noreferrer"
                  className={className}
                >
                  {link.label}
                </a>
              ) : (
                <NavLink key={link.href} href={link.href} className={className}>
                  {link.label}
                </NavLink>
              );
            })}
          </nav>

          <SiteSearch />
          <ThemeSwitch />
          <MobileMenu links={siteLinks} />
        </div>
      </div>
    </header>
  );
}
