import type { Metadata } from "next";

import { ComponentCard } from "@/components/common/component-card";
import { getComponent, getComponentSlugs } from "@/registry/lookup";

export const metadata: Metadata = {
  title: "Components",
  description: "Customize a component, then copy it as TSX or JSX.",
};

export default function ComponentsPage() {
  const components = getComponentSlugs().flatMap((slug) => {
    const entry = getComponent(slug);
    return entry ? [{ slug, definition: entry.definition }] : [];
  });

  return (
    <main className="mx-auto w-full max-w-7xl space-y-10 px-6 py-14">
      <header className="max-w-2xl space-y-3">
        <p className="text-sm font-medium text-accent">
          {components.length} components
        </p>
        <h1 className="font-display text-4xl font-semibold tracking-tight sm:text-5xl">
          Components
        </h1>
        <p className="text-lg text-muted">
          Pick one, tune it in the studio, then copy clean TSX or JSX into
          your app. No package to install.
        </p>
      </header>

      <ul className="grid gap-5 md:grid-cols-2 xl:grid-cols-3">
        {components.map(({ slug, definition }) => (
          <li key={slug} className="flex">
            <ComponentCard slug={slug} definition={definition} className="w-full" />
          </li>
        ))}
      </ul>
    </main>
  );
}
