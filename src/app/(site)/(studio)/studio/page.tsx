import type { Metadata } from "next";

import { ContinueCard } from "@/components/studio/continue-card";
import { siteConfig } from "@/config/site";
import { getComponent, getComponentSlugs } from "@/registry/lookup";

export const metadata: Metadata = {
  title: "Studio",
  description: `Pick a component, customize it visually and copy the code. ${siteConfig.description}`,
  alternates: { canonical: "/studio" },
};

/** The blank studio: pick a component from the sidebar. */
export default function StudioPage() {
  const slugs = getComponentSlugs();
  const names = Object.fromEntries(slugs.map((slug) => [slug, getComponent(slug)?.definition.name ?? slug]));

  return (
    <main className="mx-auto flex w-full max-w-3xl flex-1 flex-col justify-center gap-8 px-6 py-16">
      <div className="space-y-3">
        <p className="text-sm font-medium text-accent">Studio</p>
        <h1 className="font-display text-4xl font-semibold tracking-tight">Pick a component to customize</h1>
        <p className="max-w-xl text-lg text-muted">
          Choose one of {slugs.length} components from the list. Change its text, colors and motion, watch the
          preview update, then copy clean TSX or JSX.
        </p>
      </div>

      <ContinueCard names={names} />

      <ol className="grid grid-cols-1 gap-3 text-sm text-ink-soft sm:grid-cols-3">
        {[
          ["1", "Pick", "Browse by category or filter by name."],
          ["2", "Customize", "Presets, colors, text and motion, with a live contrast check."],
          ["3", "Copy", "TSX or JSX with your settings, zero runtime dependencies."],
        ].map(([step, title, text]) => (
          <li key={step} className="rounded-xl border border-line bg-surface p-4">
            <span className="font-mono text-xs text-muted">{step}</span>
            <span className="mt-1 block font-semibold text-ink">{title}</span>
            <span className="mt-1 block">{text}</span>
          </li>
        ))}
      </ol>
    </main>
  );
}
