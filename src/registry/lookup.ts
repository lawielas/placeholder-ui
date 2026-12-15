import { registry } from "./index.generated";
import { componentSources } from "./sources.generated";

export function getComponentSlugs() {
  return Object.keys(registry);
}

/** Own-property lookup so slugs like "constructor" cannot match prototype keys. */
export function getComponent(slug: string) {
  if (!Object.hasOwn(registry, slug) || !Object.hasOwn(componentSources, slug)) {
    return null;
  }
  return { definition: registry[slug], source: componentSources[slug] };
}
