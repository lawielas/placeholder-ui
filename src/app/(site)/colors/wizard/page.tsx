import type { Metadata } from "next";

import { PaletteWizard } from "@/colors/ui/palette-wizard";
import { PageHeader } from "@/components/layout/page-header";

export const metadata: Metadata = {
  title: "Choose your brand colors",
  description:
    "Answer five questions about what you're building and how it should feel, and get brand palettes with the reasons they fit.",
  alternates: { canonical: "/colors/wizard" },
};

export default function WizardPage() {
  return (
    <main className="mx-auto w-full max-w-4xl space-y-6 px-6 py-8">
      <PageHeader
        title="Choose your brand colors"
        breadcrumb={[
          { label: "Colors", href: "/colors" },
          { label: "Help me choose" },
        ]}
        description="Five questions, each one narrows the palettes. Skip any you're unsure about."
      />
      <PaletteWizard />
    </main>
  );
}
