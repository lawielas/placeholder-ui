import type { Metadata } from "next";
import Link from "next/link";

import { PageHeader } from "@/components/layout/page-header";
import { getPairing, PAIRINGS } from "@/fonts/pairings";
import { TYPEFACES } from "@/fonts/typefaces";
import { PairingCard } from "@/fonts/ui/pairing-card";
import { TypefaceBrowser } from "@/fonts/ui/typeface-browser";

export const metadata: Metadata = {
  title: "Fonts",
  description: `${TYPEFACES.length} typefaces and ${PAIRINGS.length} heading and body pairings, with what each one feels like, where it reads well and how to install it.`,
  alternates: { canonical: "/fonts" },
};

// A spread of moods: product, editorial, warm and playful.
const FEATURED = ["launch-notes", "front-page", "sunday-kitchen"].map((slug) => getPairing(slug)!);

export default function FontsPage() {
  return (
    <main className="mx-auto w-full max-w-7xl space-y-10 px-6 py-8">
      <PageHeader
        title="Fonts for your brand"
        description="Typefaces with the feeling they give, the jobs they do well and the ones to avoid. Every font is free and self-hosted."
      />

      <section aria-labelledby="pairings-heading" className="space-y-4">
        <div className="flex flex-wrap items-baseline justify-between gap-3">
          <h2 id="pairings-heading" className="font-display text-xl font-semibold text-ink">
            Pairings that work
          </h2>
          <Link
            href="/fonts/pairings"
            className="text-sm font-medium text-accent-strong underline underline-offset-2 hover:no-underline"
          >
            All {PAIRINGS.length} pairings
          </Link>
        </div>
        <ul className="grid grid-cols-1 gap-4 md:grid-cols-3">
          {FEATURED.map((pairing) => (
            <li key={pairing.slug}>
              <PairingCard pairing={pairing} headingLevel="h3" />
            </li>
          ))}
        </ul>
      </section>

      <section aria-labelledby="typefaces-heading" className="space-y-4">
        <h2 id="typefaces-heading" className="font-display text-xl font-semibold text-ink">
          Typefaces
        </h2>
        <TypefaceBrowser />
      </section>
    </main>
  );
}
