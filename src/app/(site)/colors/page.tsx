import type { Metadata } from "next";
import Link from "next/link";

import { COLORS } from "@/colors/colors";
import { getPalette, PALETTES } from "@/colors/palettes";
import { ColorBrowser } from "@/colors/ui/color-browser";
import { PaletteCard } from "@/colors/ui/swatches";
import { PageHeader } from "@/components/layout/page-header";

export const metadata: Metadata = {
  title: "Colors",
  description: `${COLORS.length} named colors and ${PALETTES.length} brand palettes, with shades, accessible pairings, what each color makes people feel, and a wizard to choose yours.`,
  alternates: { canonical: "/colors" },
};

// A spread of moods: warm, creative, natural and dark.
const FEATURED = ["sunday-kitchen", "launch-day", "evergreen", "gilded"].map(
  (slug) => getPalette(slug)!,
);

export default function ColorsPage() {
  return (
    <main className="mx-auto w-full max-w-7xl space-y-10 px-6 py-8">
      <PageHeader
        title="Colors for your brand"
        description="Named colors with shades, companions and the feelings they carry. Build a palette, or let five questions suggest one."
      />

      <section aria-label="Start here" className="grid grid-cols-1 gap-4 md:grid-cols-3">
        <Link
          href="/colors/wizard"
          className="group rounded-2xl border border-line bg-surface p-6 transition-shadow hover:shadow-md"
        >
          <h2 className="font-display text-xl font-semibold text-ink group-hover:underline">
            Help me choose
          </h2>
          <p className="mt-2 text-ink-soft">
            Five quick questions about what you&apos;re building and how it
            should feel. Each answer narrows the palettes.
          </p>
        </Link>
        <Link
          href="/colors/playground"
          className="group rounded-2xl border border-line bg-surface p-6 transition-shadow hover:shadow-md"
        >
          <h2 className="font-display text-xl font-semibold text-ink group-hover:underline">
            Playground
          </h2>
          <p className="mt-2 text-ink-soft">
            Choose your base, support, accent and text colors, with matches for
            each, accessibility checks and one-click fixes.
          </p>
        </Link>
        <Link
          href="/colors/brands"
          className="group rounded-2xl border border-line bg-surface p-6 transition-shadow hover:shadow-md"
        >
          <h2 className="font-display text-xl font-semibold text-ink group-hover:underline">
            Browse brand palettes
          </h2>
          <p className="mt-2 text-ink-soft">
            {PALETTES.length} ready-made palettes with how much of each color to
            use and why they work together.
          </p>
        </Link>
      </section>

      <section aria-labelledby="featured" className="space-y-4">
        <div className="flex items-baseline justify-between gap-4">
          <h2 id="featured" className="font-display text-2xl font-semibold">
            Palettes
          </h2>
          <Link
            href="/colors/brands"
            className="text-sm font-medium text-accent-strong underline underline-offset-2"
          >
            See all {PALETTES.length} palettes
          </Link>
        </div>
        <ul className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {FEATURED.map((palette) => (
            <li key={palette.slug}>
              <PaletteCard palette={palette} />
            </li>
          ))}
        </ul>
      </section>

      <section aria-labelledby="all-colors" className="space-y-4">
        <h2 id="all-colors" className="font-display text-2xl font-semibold">
          All colors
        </h2>
        <ColorBrowser colors={COLORS} />
      </section>
    </main>
  );
}
