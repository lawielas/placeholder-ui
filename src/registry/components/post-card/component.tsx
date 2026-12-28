import type { ComponentPropsWithoutRef, CSSProperties } from "react";

import { Cover } from "../../shared/parts/cover";
import { formatDay } from "../../shared/parts/dates";
import { safeHref } from "../../shared/parts/safe-href";

export type PostCardConfig = {
  image: string;
  category: string;
  title: string;
  excerpt: string;
  author: string;
  date: string;
  minutes: number;
  href: string;
  layout: "stacked" | "beside";
  width: number;
  surfaceColor: string;
  textColor: string;
  mutedColor: string;
  accentColor: string;
  borderColor: string;
  borderRadius: number;
};

export const postCardDefaults: PostCardConfig = {
  // @pui-defaults-start
  image: "",
  category: "Color",
  title: "Choosing a gray",
  excerpt: "Pure gray looks blue next to warm photos. A short guide to tinting neutrals so they belong.",
  author: "Sana Qureshi",
  date: "2026-03-04",
  minutes: 4,
  href: "#",
  layout: "stacked",
  width: 380,
  surfaceColor: "#FFFFFF",
  textColor: "#1C1917",
  mutedColor: "#57534E",
  accentColor: "#BE123C",
  borderColor: "#E7E5E4",
  borderRadius: 18,
  // @pui-defaults-end
};

type PostCardProps = Partial<PostCardConfig> & Omit<ComponentPropsWithoutRef<"article">, "title">;

/**
 * A preview of an article. The title is the only link, and its hit area
 * covers the card: one short thing to Tab to, a big thing to click.
 */
export function PostCard({
  image = postCardDefaults.image,
  category = postCardDefaults.category,
  title = postCardDefaults.title,
  excerpt = postCardDefaults.excerpt,
  author = postCardDefaults.author,
  date = postCardDefaults.date,
  minutes = postCardDefaults.minutes,
  href = postCardDefaults.href,
  layout = postCardDefaults.layout,
  width = postCardDefaults.width,
  surfaceColor = postCardDefaults.surfaceColor,
  textColor = postCardDefaults.textColor,
  mutedColor = postCardDefaults.mutedColor,
  accentColor = postCardDefaults.accentColor,
  borderColor = postCardDefaults.borderColor,
  borderRadius = postCardDefaults.borderRadius,
  className = "",
  style,
  ...props
}: PostCardProps) {
  const beside = layout === "beside";
  return (
    <div className="@container w-full" style={{ maxWidth: beside ? Math.max(width, 560) : width }}>
      <article
        {...props}
        className={`group relative flex h-full flex-col overflow-hidden border transition-shadow hover:shadow-lg has-focus-visible:outline-2 has-focus-visible:outline-offset-2 motion-reduce:transition-none ${beside ? "@md:flex-row" : ""} ${className}`}
        style={{ backgroundColor: surfaceColor, color: textColor, borderColor, borderRadius, outlineColor: accentColor, ...style }}
      >
        <div className={`relative aspect-video shrink-0 overflow-hidden ${beside ? "@md:aspect-auto @md:w-2/5" : ""}`}>
          <div className="absolute inset-0 transition-transform duration-500 group-hover:scale-105 motion-reduce:transform-none motion-reduce:transition-none">
            {image ? (
              <img src={image} alt="" loading="lazy" className="size-full object-cover" />
            ) : (
              <Cover seed={title.length} color={accentColor} surface={surfaceColor} />
            )}
          </div>
        </div>
        <div className="flex flex-1 flex-col gap-2 p-5">
          {category && (
            <p className="text-sm font-semibold" style={{ color: accentColor }}>
              {category}
            </p>
          )}
          <p className="text-xl font-semibold tracking-tight text-balance">
            <a href={safeHref(href)} className="underline-offset-4 outline-none group-hover:underline after:absolute after:inset-0">
              {title}
            </a>
          </p>
          {excerpt && (
            <p className="text-sm leading-relaxed text-pretty" style={{ color: mutedColor }}>
              {excerpt}
            </p>
          )}
          <p className="mt-auto flex flex-wrap gap-x-2 pt-2 text-sm" style={{ color: mutedColor } as CSSProperties}>
            {author && <span className="font-medium">{author}</span>}
            {author && <span aria-hidden="true">·</span>}
            <time dateTime={date}>{formatDay(date)}</time>
            {minutes > 0 && <span aria-hidden="true">·</span>}
            {minutes > 0 && <span>{minutes} min read</span>}
          </p>
        </div>
      </article>
    </div>
  );
}
