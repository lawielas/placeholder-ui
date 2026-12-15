"use client";

import { registry } from "@/registry/index.generated";
import type { ComponentSource } from "@/registry/types";

import { ComponentStudio } from "./component-studio";

interface StudioLoaderProps {
  slug: string;
  source: ComponentSource;
}

/**
 * Definitions contain functions (the component, the Zod schema) and cannot be
 * passed from a Server Component, so the client looks them up by slug.
 */
export function StudioLoader({ slug, source }: StudioLoaderProps) {
  const definition = Object.hasOwn(registry, slug) ? registry[slug] : null;

  if (!definition) return null;

  return <ComponentStudio definition={definition} source={source} />;
}
