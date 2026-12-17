import Link from "next/link";

import { Logo } from "@/components/common/logo";
import { siteConfig } from "@/config/site";
import { getComponent, getComponentSlugs } from "@/registry/lookup";

import { MobileMenu } from "./mobile-menu";
import { siteLinks } from "./site-links";
import { StudioLink } from "./studio-link";

/** slug → name, so "Continue: …" shows current names and skips removed components. */
function componentNames() {
  return Object.fromEntries(
    getComponentSlugs().map((slug) => [slug, getComponent(slug)?.definition.name ?? slug]),
  );
}

export function SiteHeader() {
  const names = componentNames();
  return (
    <header className="sticky top-0 z-40 border-b border-line/80 bg-canvas/80 backdrop-blur-md">
      <div className="relative mx-auto flex h-16 w-full max-w-7xl items-center justify-between px-4 sm:px-6">
        <Link
          href="/"
          aria-label={`${siteConfig.name} home`}
          className="rounded-md"
        >
          <Logo />
        </Link>

        {/* Wide screens: inline links. Small screens: the menu below. */}
        <nav
          aria-label="Main"
          className="hidden items-center gap-1 text-sm sm:flex"
        >
          {siteLinks.map((link) => {
            const className = link.primary
              ? "ml-2 rounded-lg bg-ink px-3.5 py-2 font-medium text-white transition-colors hover:bg-ink-soft"
              : "rounded-md px-3 py-2 font-medium text-ink-soft transition-colors hover:bg-line/60 hover:text-ink";
            if (link.primary) {
              return <StudioLink key={link.href} names={names} className={className} compact />;
            }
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
              <Link key={link.href} href={link.href} className={className}>
                {link.label}
              </Link>
            );
          })}
        </nav>

        <MobileMenu links={siteLinks} names={names} />
      </div>
    </header>
  );
}
