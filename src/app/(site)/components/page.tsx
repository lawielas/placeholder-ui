import type { Metadata } from "next";

import {
  ComponentBrowser,
  type BrowserItem,
} from "@/components/common/component-browser";
import { ComponentCard } from "@/components/common/component-card";
import { categories, categoryLabel } from "@/config/categories";
import { BrandKitBar } from "@/studio/brand-kit-panel";
import { getComponent, getComponentSlugs } from "@/registry/lookup";

export const metadata: Metadata = {
  alternates: { canonical: "/components" },
  title: "Components",
  description: "Customize a component, then copy it as TSX or JSX.",
};

const categoryOrder = categories.map((category) => category.id as string);

export default function ComponentsPage() {
  const items: BrowserItem[] = getComponentSlugs()
    .flatMap((slug) => {
      const entry = getComponent(slug);
      return entry ? [{ slug, definition: entry.definition }] : [];
    })
    .sort(
      (a, b) =>
        categoryOrder.indexOf(a.definition.category) -
          categoryOrder.indexOf(b.definition.category) ||
        a.definition.name.localeCompare(b.definition.name),
    )
    .map(({ slug, definition }) => ({
      slug,
      name: definition.name,
      description: definition.description,
      category: definition.category,
      categoryLabel: categoryLabel(definition.category),
      tags: definition.tags,
      card: (
        <ComponentCard slug={slug} definition={definition} className="w-full" />
      ),
    }));

  return (
    <main className="mx-auto w-full max-w-7xl space-y-10 px-6 py-14">
      <header className="max-w-2xl space-y-3">
        <h1 className="font-display text-4xl font-semibold tracking-tight sm:text-5xl">
          Components
        </h1>
        <p className="text-lg text-muted">
          Pick one, tune it in the studio, then copy clean TSX or JSX into
          your app. No package to install.
        </p>
      </header>

      <BrandKitBar />

      <ComponentBrowser
        items={items}
        categories={categories.map(({ id, label }) => ({ id, label }))}
      />
    </main>
  );
}
