import type { Metadata } from "next";

import { PageHeader } from "@/components/layout/page-header";
import { PAIRINGS } from "@/fonts/pairings";
import { PairingCard } from "@/fonts/ui/pairing-card";

export const metadata: Metadata = {
  title: "Font pairings",
  description: `${PAIRINGS.length} heading and body font pairings, each with why the two work together, a palette to try them in and install steps.`,
  alternates: { canonical: "/fonts/pairings" },
};

export default function PairingsPage() {
  return (
    <main className="mx-auto w-full max-w-7xl space-y-8 px-6 py-8">
      <PageHeader
        breadcrumb={[{ label: "Fonts", href: "/fonts" }]}
        title="Font pairings"
        description="A heading font and a body font that work together, each shown in a palette that suits it."
      />
      <ul className="grid grid-cols-1 gap-4 md:grid-cols-2 xl:grid-cols-3">
        {PAIRINGS.map((pairing) => (
          <li key={pairing.slug}>
            <PairingCard pairing={pairing} />
          </li>
        ))}
      </ul>
    </main>
  );
}
