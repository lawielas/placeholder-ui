import Link from "next/link";

import { categoryLabel } from "@/config/categories";

import { BrandedPreview } from "./branded-preview";
import type { AnyComponentDefinition } from "@/registry/types";

interface ComponentCardProps {
  slug: string;
  definition: AnyComponentDefinition;
  className?: string;
  canvasClassName?: string;
  /** Hide the category line where a heading already names it. */
  showCategory?: boolean;
}

/**
 * Live preview of a registry component (its defaults, or your brand kit).
 * The preview stays interactive, so it isn't inside the link: the name is
 * the link, and it stretches over the card's footer so all of it is
 * clickable with a single tab stop.
 */
export function ComponentCard({
  slug,
  definition,
  className = "",
  canvasClassName = "h-60",
  showCategory = true,
}: ComponentCardProps) {
  return (
    <article
      className={`group flex min-w-0 flex-col rounded-2xl border border-line bg-surface shadow-xs transition-shadow hover:shadow-md has-[a:focus-visible]:shadow-md ${
        // An open menu may spill past an overlay's card; the card in use sits on top.
        definition.stage === "overlay" ? "relative focus-within:z-30 hover:z-30" : "overflow-hidden"
      } ${className}`}
    >
      {/* Live preview, following the site-wide brand kit. */}
      <BrandedPreview slug={slug} className={canvasClassName} />

      <div className="relative flex flex-1 items-start justify-between gap-3 border-t border-line p-4">
        <div className="min-w-0 space-y-1">
          {showCategory && (
            <p className="text-xs font-medium tracking-wider text-muted uppercase">
              {categoryLabel(definition.category)}
            </p>
          )}
          <h3 className="font-display text-base font-semibold tracking-tight">
            <Link
              href={`/components/${slug}`}
              className="after:absolute after:inset-0 after:rounded-b-2xl focus-visible:outline-none focus-visible:after:outline-2 focus-visible:after:-outline-offset-2 focus-visible:after:outline-accent"
            >
              {definition.name}
            </Link>
          </h3>
          <p className="line-clamp-2 text-sm text-muted">
            {definition.description}
          </p>
        </div>
        <svg
          viewBox="0 0 24 24"
          aria-hidden="true"
          className="mt-0.5 size-4 shrink-0 text-muted transition group-hover:translate-x-0.5 group-hover:text-accent"
          fill="none"
          stroke="currentColor"
          strokeWidth="2"
          strokeLinecap="round"
          strokeLinejoin="round"
        >
          <path d="M5 12h14M13 6l6 6-6 6" />
        </svg>
      </div>
    </article>
  );
}
