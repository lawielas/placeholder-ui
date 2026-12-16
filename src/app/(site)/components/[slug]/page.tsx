import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";

import { categoryLabel } from "@/config/categories";
import { siteConfig } from "@/config/site";
import { getComponent, getComponentSlugs } from "@/registry/lookup";
import { StudioLoader } from "@/studio/studio-loader";

export function generateStaticParams() {
  return getComponentSlugs().map((slug) => ({ slug }));
}

export async function generateMetadata({
  params,
}: PageProps<"/components/[slug]">): Promise<Metadata> {
  const { slug } = await params;
  const entry = getComponent(slug);
  if (!entry) return {};

  return {
    title: entry.definition.name,
    description: entry.definition.description,
    // Shared studio links carry settings in the query; index the clean URL.
    alternates: { canonical: `/components/${slug}` },
    openGraph: {
      title: `${entry.definition.name} — ${siteConfig.name}`,
      description: entry.definition.description,
      url: `/components/${slug}`,
    },
  };
}

export default async function ComponentPage({
  params,
}: PageProps<"/components/[slug]">) {
  const { slug } = await params;
  const entry = getComponent(slug);
  if (!entry) notFound();

  const { definition, source } = entry;

  return (
    <main className="mx-auto w-full max-w-7xl space-y-8 px-6 py-10">
      <header className="space-y-3">
        <nav aria-label="Breadcrumb" className="text-sm text-muted">
          <Link href="/components" className="hover:text-ink hover:underline">
            Components
          </Link>
          <span aria-hidden="true" className="mx-2">/</span>
          <span>{categoryLabel(definition.category)}</span>
        </nav>

        <h1 className="font-display text-4xl font-semibold tracking-tight">
          {definition.name}
        </h1>

        <p className="max-w-2xl text-lg text-muted">{definition.description}</p>
      </header>

      <StudioLoader slug={slug} source={source} />
    </main>
  );
}
