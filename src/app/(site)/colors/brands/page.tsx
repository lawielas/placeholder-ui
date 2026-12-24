import type { Metadata } from "next";
import Link from "next/link";

import { PALETTES } from "@/colors/palettes";
import { INDUSTRIES } from "@/colors/types";
import { PaletteCard } from "@/colors/ui/swatches";
import { PageHeader } from "@/components/layout/page-header";

export const metadata: Metadata = {
  title: "Brand palettes",
  description: `${PALETTES.length} accessible brand palettes, each with how much of every color to use, why they work together and the feeling they give.`,
  alternates: { canonical: "/colors/brands" },
};

export default function BrandsPage() {
  return (
    <main className="mx-auto w-full max-w-7xl space-y-8 px-6 py-8">
      <PageHeader
        title="Brand palettes"
        breadcrumb={[
          { label: "Colors", href: "/colors" },
          { label: "Brand palettes" },
        ]}
        description={
          <>
            A base, support, accent and text color, and how much of each to use.{" "}
            <Link
              href="/colors/wizard"
              className="font-medium text-accent-strong underline underline-offset-2"
            >
              Help me choose
            </Link>
          </>
        }
      />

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
            <ul className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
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
