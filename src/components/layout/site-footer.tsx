import Link from "next/link";

import { LogoMark } from "@/components/common/logo";
import { docsPages } from "@/config/docs";
import { siteConfig } from "@/config/site";

const columns = [
  {
    title: "Build",
    links: [
      { label: "Components", href: "/components" },
      { label: "Studio", href: "/studio" },
      { label: "Color playground", href: "/colors/playground" },
      { label: "Palette wizard", href: "/colors/wizard" },
    ],
  },
  {
    title: "Browse",
    links: [
      { label: "Colors", href: "/colors" },
      { label: "Brand palettes", href: "/colors/brands" },
      { label: "Fonts", href: "/fonts" },
      { label: "Font pairings", href: "/fonts/pairings" },
    ],
  },
  { title: "Docs", links: docsPages.map(({ label, href }) => ({ label, href })) },
];

export function SiteFooter() {
  return (
    <footer className="mt-24 border-t border-line">
      <div className="mx-auto grid w-full max-w-7xl gap-10 px-6 py-12 text-sm text-muted sm:grid-cols-[minmax(0,2fr)_repeat(3,minmax(0,1fr))]">
        <div className="space-y-3">
          <p className="flex items-center gap-2">
            <LogoMark className="size-5 text-ink" />
            <span>
              {siteConfig.name} · v{siteConfig.version}
            </span>
          </p>
          <p className="max-w-xs text-pretty">Built with React, TypeScript and Tailwind CSS.</p>
          <a href={siteConfig.links.github} target="_blank" rel="noreferrer" className="inline-block hover:text-ink hover:underline">
            Source on GitHub
          </a>
        </div>
        {columns.map((column) => (
          <nav key={column.title} aria-label={`${column.title} links`}>
            <p className="font-medium text-ink">{column.title}</p>
            <ul className="mt-2">
              {column.links.map((link) => (
                <li key={link.href}>
                  <Link href={link.href} className="inline-block py-1 hover:text-ink hover:underline">
                    {link.label}
                  </Link>
                </li>
              ))}
            </ul>
          </nav>
        ))}
      </div>
    </footer>
  );
}
