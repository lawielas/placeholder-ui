"use client";

import { registry } from "@/registry/index.generated";
import { brandValues } from "@/studio/brand-kit";
import { useBrandKit, usePreviewMode } from "@/studio/brand-kit-store";

/**
 * A gallery preview that follows the site-wide brand kit and Light/Dark
 * preview. The server and first render use the plain defaults (the kit is
 * only known in the browser), so the HTML always matches.
 */
export function BrandedPreview({ slug, className = "" }: { slug: string; className?: string }) {
  const { kit, enabled } = useBrandKit();
  const mode = usePreviewMode();
  const definition = Object.hasOwn(registry, slug) ? registry[slug] : null;
  if (!definition) return null;

  const Preview = definition.component;
  const props = enabled ? { ...definition.defaults, ...brandValues(definition, kit, mode) } : definition.defaults;

  return (
    <div
      data-mode={mode}
      className={`flex shrink-0 items-center justify-center overflow-hidden p-8 transition-colors ${
        mode === "dark" ? "bg-neutral-950 bg-dots-dark" : "bg-canvas bg-dots"
      } ${className}`}
    >
      <Preview {...props} />
    </div>
  );
}
