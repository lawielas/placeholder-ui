import type { Metadata } from "next";
import Link from "next/link";

import { PaletteWizard } from "@/colors/ui/palette-wizard";

export const metadata: Metadata = {
  title: "Choose your brand colors",
  description:
    "Answer five questions about what you're building and how it should feel, and get brand palettes with the reasons they fit.",
  alternates: { canonical: "/colors/wizard" },
};

export default function WizardPage() {
  return (
    <main className="mx-auto w-full max-w-4xl space-y-8 px-6 py-10">
      <header className="space-y-3">
        <nav aria-label="Breadcrumb" className="text-sm text-muted">
          <Link href="/colors" className="hover:text-ink hover:underline">
            Colors
          </Link>
          <span aria-hidden="true" className="mx-2">
            /
          </span>
          <span>Help me choose</span>
        </nav>
        <h1 className="font-display text-4xl font-semibold tracking-tight">
          Choose your brand colors
        </h1>
        <p className="text-lg text-ink-soft">
          Five questions. Each answer narrows the palettes, and every suggestion
          says why it fits. Skip anything you&apos;re unsure about.
        </p>
      </header>
      <PaletteWizard />
    </main>
  );
}
