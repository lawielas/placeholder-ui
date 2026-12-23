import { siteUrl } from "@/config/site-url";
import { siteConfig } from "@/config/site";
import { decodeConfig } from "@/lib/url-state";
import { generateComponentCode } from "@/studio/code-generator/generate-code";

import { getComponent, getComponentSlugs } from "./lookup";

/**
 * Components in the shadcn registry format, so its CLI can install them:
 * https://ui.shadcn.com/docs/registry. Settings travel in the query exactly
 * as in a studio link and pass the same validation.
 */

function describe(slug: string) {
  const { definition } = getComponent(slug)!;
  return {
    name: slug,
    type: "registry:ui" as const,
    title: definition.name,
    description: definition.description,
    dependencies: definition.dependencies,
    categories: [definition.category],
  };
}

export function registryItem(slug: string, search: string) {
  const entry = getComponent(slug);
  if (!entry) return null;
  const { definition, source } = entry;
  const { config, rejected } = decodeConfig(definition, search);
  const path = `${slug}.tsx`;

  return {
    $schema: "https://ui.shadcn.com/schema/registry-item.json",
    ...describe(slug),
    files: [
      {
        path,
        type: "registry:ui" as const,
        content: generateComponentCode(source.tsx, config, { clientComponent: definition.clientComponent }),
      },
    ],
    // Shown by the CLI after installing.
    docs: [
      rejected.length > 0 && `These settings weren't valid, so the defaults were used: ${rejected.join(", ")}.`,
      `Change it in the studio: ${siteUrl}/components/${slug}`,
    ]
      .filter(Boolean)
      .join("\n"),
  };
}

export function registryIndex() {
  return {
    $schema: "https://ui.shadcn.com/schema/registry.json",
    name: "placeholder-ui",
    homepage: siteConfig.links.website,
    items: getComponentSlugs().map((slug) => ({
      ...describe(slug),
      files: [{ path: `${slug}.tsx`, type: "registry:ui" as const }],
    })),
  };
}
