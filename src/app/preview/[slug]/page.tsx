import type { Metadata } from "next";
import { notFound } from "next/navigation";

import { getComponent, getComponentSlugs } from "@/registry/lookup";
import { PreviewRuntime } from "@/studio/preview/preview-runtime";

/**
 * Isolated preview, embedded by the studio in an iframe. It has no site
 * chrome and its own viewport, so responsive utilities and container
 * queries behave as they would in a real app.
 */
/**
 * This page is only ever loaded as the iframe's own document, never reached
 * by in-app (client-side) navigation, so instant-navigation validation
 * doesn't apply: let it read `params` up front.
 */
export const instant = false;

export function generateStaticParams() {
  return getComponentSlugs().map((slug) => ({ slug }));
}

export async function generateMetadata({
  params,
}: PageProps<"/preview/[slug]">): Promise<Metadata> {
  const { slug } = await params;
  const entry = getComponent(slug);

  return {
    title: entry ? `${entry.definition.name} preview` : "Preview",
    robots: { index: false, follow: false },
  };
}

export default async function PreviewPage({
  params,
}: PageProps<"/preview/[slug]">) {
  const { slug } = await params;
  if (!getComponent(slug)) notFound();

  return <PreviewRuntime slug={slug} />;
}
