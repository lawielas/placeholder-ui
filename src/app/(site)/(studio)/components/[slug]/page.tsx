import type { Metadata } from "next";
import { Suspense } from "react";
import { notFound } from "next/navigation";

import { categoryLabel } from "@/config/categories";
import { siteConfig } from "@/config/site";
import { getComponent, getComponentSlugs } from "@/registry/lookup";
import { StudioLoader } from "@/studio/studio-loader";
import { PageHeader } from "@/components/layout/page-header";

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

/**
 * The page frame renders without the slug, so it's shared by every
 * component (one prefetch serves all links, and switching components in the
 * sidebar is instant). Only the component's own content reads `params`,
 * inside Suspense. Every slug is still prerendered, so first loads and
 * crawlers get the full page.
 */
export default function ComponentPage({
  params,
}: PageProps<"/components/[slug]">) {
  return (
    <main className="mx-auto w-full max-w-7xl space-y-5 px-6 py-6">
      <Suspense fallback={<StudioSkeleton />}>
        <ComponentDetails params={params} />
      </Suspense>
    </main>
  );
}

async function ComponentDetails({
  params,
}: {
  params: PageProps<"/components/[slug]">["params"];
}) {
  const { slug } = await params;
  const entry = getComponent(slug);
  if (!entry) notFound();

  const { definition, source } = entry;

  return (
    <>
      <PageHeader
        title={definition.name}
        description={definition.description}
        breadcrumb={[
          { label: "Components", href: "/components" },
          { label: categoryLabel(definition.category) },
        ]}
      />

      <StudioLoader slug={slug} source={source} />
    </>
  );
}

/** Same shape as the studio, so nothing jumps when the content arrives. */
function StudioSkeleton() {
  const block =
    "animate-pulse rounded-lg bg-line/70 motion-reduce:animate-none";
  return (
    <div aria-busy="true">
      <p role="status" className="sr-only">
        Loading component
      </p>
      <div aria-hidden="true" className="space-y-5">
        <div className="space-y-2">
          <div className={`h-4 w-40 ${block}`} />
          <div className={`h-8 w-56 ${block}`} />
          <div className={`h-5 w-full max-w-md ${block}`} />
        </div>
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-[minmax(0,1fr)_340px]">
          <div className={`h-[34rem] rounded-2xl ${block}`} />
          <div className={`h-[34rem] rounded-2xl ${block}`} />
        </div>
      </div>
    </div>
  );
}
