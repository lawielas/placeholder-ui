import Link from "next/link";

import { categoryLabel } from "@/config/categories";
import type { AnyComponentDefinition } from "@/registry/types";

interface ComponentCardProps {
  slug: string;
  definition: AnyComponentDefinition;
  className?: string;
  canvasClassName?: string;
}

/**
 * Live preview of a registry component with its defaults. The preview stays
 * interactive, so only the footer is a link (no controls nested inside <a>).
 */
export function ComponentCard({
  slug,
  definition,
  className = "",
  canvasClassName = "h-60",
}: ComponentCardProps) {
  const Preview = definition.component;

  return (
    <article
      className={`group flex min-w-0 flex-col overflow-hidden rounded-2xl border border-line bg-surface shadow-xs transition-shadow hover:shadow-md ${className}`}
    >
      <div
        className={`flex shrink-0 items-center justify-center overflow-hidden bg-canvas bg-dots p-8 ${canvasClassName}`}
      >
        <Preview {...definition.defaults} />
      </div>

      <div className="flex flex-1 items-end justify-between gap-4 border-t border-line p-5">
        <div className="min-w-0 space-y-1">
          <p className="text-xs font-medium tracking-wider text-muted uppercase">
            {categoryLabel(definition.category)}
          </p>
          <h3 className="font-display text-lg font-semibold tracking-tight">
            {definition.name}
          </h3>
          <p className="text-sm text-muted">{definition.description}</p>
        </div>

        <Link
          href={`/components/${slug}`}
          className="shrink-0 rounded-lg border border-line px-3 py-1.5 text-sm font-medium transition-colors hover:border-accent hover:text-accent"
        >
          Customize<span className="sr-only"> {definition.name}</span> →
        </Link>
      </div>
    </article>
  );
}
