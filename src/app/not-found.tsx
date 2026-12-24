import type { Metadata } from "next";
import Link from "next/link";

import { SiteShell } from "@/components/layout/site-shell";

export const metadata: Metadata = {
  title: "Page not found",
  description: "There's nothing at this address.",
};

const places = [
  { href: "/components", label: "Components", text: "Every component, live" },
  { href: "/colors", label: "Colors", text: "Named colors and brand palettes" },
  { href: "/fonts", label: "Fonts", text: "Typefaces and pairings" },
  { href: "/docs", label: "Docs", text: "How it works" },
];

/** Unknown addresses, and unknown components, colors, palettes, fonts and pairings. */
export default function NotFound() {
  return (
    <SiteShell>
      <main className="mx-auto w-full max-w-3xl px-6 py-20 sm:py-28">
        <p className="font-mono text-sm text-accent">404</p>
        <h1 className="mt-3 font-display text-4xl font-semibold tracking-tight text-balance sm:text-5xl">
          There&apos;s nothing at this address
        </h1>
        <p className="mt-4 max-w-xl text-lg text-pretty text-muted">
          The link may be old or mistyped. Search the site from the top of the page, or start from one of these.
        </p>
        <ul className="mt-10 grid grid-cols-1 gap-3 sm:grid-cols-2">
          {places.map((place) => (
            <li key={place.href}>
              <Link
                href={place.href}
                className="block rounded-xl border border-line bg-surface px-5 py-4 transition-colors hover:border-line-strong"
              >
                <span className="font-medium text-ink">{place.label}</span>
                <span className="mt-0.5 block text-sm text-muted">{place.text}</span>
              </Link>
            </li>
          ))}
        </ul>
      </main>
    </SiteShell>
  );
}
