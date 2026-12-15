import Link from "next/link";

import { Logo } from "@/components/common/logo";
import { siteConfig } from "@/config/site";

export function SiteHeader() {
  return (
    <header className="sticky top-0 z-40 border-b border-line/80 bg-canvas/80 backdrop-blur-md">
      <div className="mx-auto flex h-16 w-full max-w-7xl items-center justify-between px-6">
        <Link href="/" aria-label={`${siteConfig.name} home`} className="rounded-md">
          <Logo />
        </Link>

        <nav aria-label="Main" className="flex items-center gap-1 text-sm">
          <Link
            href="/components"
            className="rounded-md px-3 py-2 font-medium text-ink-soft transition-colors hover:bg-line/60 hover:text-ink"
          >
            Components
          </Link>

          <Link
            href="/docs"
            className="rounded-md px-3 py-2 font-medium text-ink-soft transition-colors hover:bg-line/60 hover:text-ink"
          >
            Docs
          </Link>

          {siteConfig.links.github && (
            <a
              href={siteConfig.links.github}
              target="_blank"
              rel="noreferrer"
              className="rounded-md px-3 py-2 font-medium text-ink-soft transition-colors hover:bg-line/60 hover:text-ink"
            >
              GitHub
            </a>
          )}

          <Link
            href="/components/gradient-button"
            className="ml-2 hidden rounded-lg bg-ink sm:inline-block px-3.5 py-2 font-medium text-white transition-colors hover:bg-ink-soft"
          >
            Open studio
          </Link>
        </nav>
      </div>
    </header>
  );
}
