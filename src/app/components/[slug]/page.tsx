import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";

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
    title: `${entry.definition.name} — ${siteConfig.name}`,
    description: entry.definition.description,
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
    <main className="mx-auto w-full max-w-7xl space-y-8 p-6">
      <header className="space-y-2">
        <p className="text-sm text-neutral-500">
          <Link href="/components" className="hover:underline">
            Components
          </Link>{" "}
          / <span className="capitalize">{definition.category}</span>
        </p>

        <h1 className="text-3xl font-bold">{definition.name}</h1>

        <p className="text-neutral-500">{definition.description}</p>
      </header>

      <StudioLoader slug={slug} source={source} />
    </main>
  );
}
