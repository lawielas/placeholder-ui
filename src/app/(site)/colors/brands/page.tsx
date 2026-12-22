import type { Metadata } from "next";
import Link from "next/link";

import { PALETTES } from "@/colors/palettes";
import { INDUSTRIES } from "@/colors/types";
import { PaletteCard } from "@/colors/ui/swatches";

export const metadata: Metadata = {
  title: "Brand palettes",
  description: `${PALETTES.length} accessible brand palettes, each with how much of every color to use, why they work together and the feeling they give.`,
  alternates: { canonical: "/colors/brands" },
};

export default function BrandsPage() {
  return (
    <main className="mx-auto w-full max-w-7xl space-y-10 px-6 py-10">
      <header className="max-w-3xl space-y-3">
        <nav aria-label="Breadcrumb" className="text-sm text-muted">
          <Link href="/colors" className="hover:text-ink hover:underline">
            Colors
          </Link>
          <span aria-hidden="true" className="mx-2">
            /
          </span>
          <span>Brand palettes</span>
        </nav>
        <h1 className="font-display text-4xl font-semibold tracking-tight">
          Brand palettes
        </h1>
        <p className="text-lg text-ink-soft">
          Each palette has four roles: a base for most of the page, a support
          color for sections, an accent for actions and a text color. The bar
          shows how much of each to use. Not sure where to start?{" "}
          <Link
            href="/colors/wizard"
            className="font-medium text-accent-strong underline underline-offset-2"
          >
            Answer five questions
          </Link>
          .
        </p>
      </header>

      {INDUSTRIES.map((industry) => {
        const list = PALETTES.filter((p) => p.industries[0] === industry.id);
        if (list.length === 0) return null;
        return (
          <section
            key={industry.id}
            aria-labelledby={`industry-${industry.id}`}
            className="space-y-4"
          >
            <h2
              id={`industry-${industry.id}`}
              className="font-display text-xl font-semibold"
            >
              {industry.label}
            </h2>
            <ul className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
              {list.map((palette) => (
                <li key={palette.slug}>
                  <PaletteCard palette={palette} />
                </li>
              ))}
            </ul>
          </section>
        );
      })}
    </main>
  );
}
