import type { Metadata } from "next";
import Link from "next/link";

import { siteConfig } from "@/config/site";
import { getComponent, getComponentSlugs } from "@/registry/lookup";

export const metadata: Metadata = {
  title: `Components — ${siteConfig.name}`,
  description: siteConfig.description,
};

export default function ComponentsPage() {
  const components = getComponentSlugs().flatMap((slug) => {
    const entry = getComponent(slug);
    return entry ? [{ slug, ...entry.definition }] : [];
  });

  return (
    <main className="mx-auto w-full max-w-7xl space-y-8 p-6">
      <header className="space-y-2">
        <h1 className="text-3xl font-bold">Components</h1>
        <p className="text-neutral-500">
          Customize a component, then copy it as TSX or JSX.
        </p>
      </header>

      <ul className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {components.map((component) => (
          <li key={component.slug}>
            <Link
              href={`/components/${component.slug}`}
              className="block h-full space-y-1 rounded-xl border p-5 transition-colors hover:bg-neutral-50"
            >
              <p className="text-xs uppercase tracking-wide text-neutral-500">
                {component.category}
              </p>
              <h2 className="font-semibold">{component.name}</h2>
              <p className="text-sm text-neutral-500">
                {component.description}
              </p>
            </Link>
          </li>
        ))}
      </ul>
    </main>
  );
}
