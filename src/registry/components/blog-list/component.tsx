import type { ComponentPropsWithoutRef, CSSProperties } from "react";

import { BlockShell, SectionHeader, subHeading, type BlockHeadingLevel } from "../../shared/parts/block-layout";
import { Cover } from "../../shared/parts/cover";
import { formatDay } from "../../shared/parts/dates";
import { safeHref } from "../../shared/parts/safe-href";

export type BlogPost = { title: string; excerpt: string; category: string; author: string; date: string; href: string };

export type BlogListConfig = {
  title: string;
  subtitle: string;
  posts: BlogPost[];
  featuredFirst: boolean;
  showCovers: boolean;
  allLabel: string;
  allHref: string;
  headingLevel: BlockHeadingLevel;
  backgroundColor: string;
  textColor: string;
  mutedColor: string;
  accentColor: string;
  borderColor: string;
  borderRadius: number;
};

export const blogListDefaults: BlogListConfig = {
  // @pui-defaults-start
  title: "From the blog",
  subtitle: "Notes on building interfaces people can actually use.",
  posts: [
    {
      title: "The dialog that wouldn't close",
      excerpt: "How one missing key handler locked keyboard users out of checkout, and the test that would have caught it.",
      category: "Accessibility",
      author: "Kwame Boateng",
      date: "2026-03-18",
      href: "#dialog",
    },
    {
      title: "Choosing a gray",
      excerpt: "Pure gray looks blue next to warm photos. A short guide to tinting neutrals.",
      category: "Color",
      author: "Sana Qureshi",
      date: "2026-03-04",
      href: "#gray",
    },
    {
      title: "Fewer settings, better defaults",
      excerpt: "We removed eleven options. Support messages went down.",
      category: "Product",
      author: "Ines Marchetti",
      date: "2026-02-19",
      href: "#defaults",
    },
    {
      title: "What a skeleton screen is for",
      excerpt: "It isn't about speed. It's about not making people read the page twice.",
      category: "Design",
      author: "Sana Qureshi",
      date: "2026-02-02",
      href: "#skeleton",
    },
  ],
  featuredFirst: true,
  showCovers: true,
  allLabel: "All posts",
  allHref: "#",
  headingLevel: "h2",
  backgroundColor: "#FFFFFF",
  textColor: "#1C1917",
  mutedColor: "#57534E",
  accentColor: "#1D4ED8",
  borderColor: "#E7E5E4",
  borderRadius: 16,
  // @pui-defaults-end
};

type BlogListProps = Omit<Partial<BlogListConfig>, "posts"> &
  ComponentPropsWithoutRef<"section"> & {
    /** Give a post an `image` URL to replace its drawn cover. */
    posts?: (BlogPost & { image?: string })[];
  };

/**
 * Recent posts as a list of articles. The title is the link and its hit area
 * covers the whole post, so screen readers hear a short link and mouse users
 * can click anywhere.
 */
export function BlogList({
  title = blogListDefaults.title,
  subtitle = blogListDefaults.subtitle,
  posts = blogListDefaults.posts,
  featuredFirst = blogListDefaults.featuredFirst,
  showCovers = blogListDefaults.showCovers,
  allLabel = blogListDefaults.allLabel,
  allHref = blogListDefaults.allHref,
  headingLevel = blogListDefaults.headingLevel,
  backgroundColor = blogListDefaults.backgroundColor,
  textColor = blogListDefaults.textColor,
  mutedColor = blogListDefaults.mutedColor,
  accentColor = blogListDefaults.accentColor,
  borderColor = blogListDefaults.borderColor,
  borderRadius = blogListDefaults.borderRadius,
  ...props
}: BlogListProps) {
  const PostTitle = subHeading(headingLevel);
  return (
    <BlockShell {...props} backgroundColor={backgroundColor} textColor={textColor} inner="flex flex-col gap-10">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <SectionHeader level={headingLevel} title={title} subtitle={subtitle} mutedColor={mutedColor} />
        {allLabel && (
          <a
            href={safeHref(allHref)}
            className="inline-flex min-h-11 items-center rounded-sm font-semibold underline-offset-4 hover:underline focus-visible:outline-2 focus-visible:outline-offset-2"
            style={{ color: accentColor, outlineColor: accentColor }}
          >
            {allLabel}
            <span aria-hidden="true" className="ml-1.5">
              →
            </span>
          </a>
        )}
      </div>
      <ul className="grid gap-x-6 gap-y-10 @2xl:grid-cols-2 @4xl:grid-cols-3">
        {posts.map((post, index) => {
          const featured = featuredFirst && index === 0;
          return (
            <li
              key={`${post.title}-${index}`}
              className={`${featured ? "@2xl:col-span-2 @4xl:col-span-3" : ""} ${showCovers ? "" : "border-t pt-6"}`}
              style={{ borderColor }}
            >
              <article
                className={`group relative flex h-full flex-col gap-5 ${featured ? "@4xl:flex-row @4xl:items-center @4xl:gap-10" : ""}`}
              >
                {showCovers && (
                  <div
                    className={`relative aspect-video shrink-0 overflow-hidden ${featured ? "@4xl:w-3/5" : ""}`}
                    style={{ borderRadius }}
                  >
                    {post.image ? (
                      <img src={post.image} alt="" loading="lazy" className="size-full object-cover" />
                    ) : (
                      <Cover seed={index} color={accentColor} surface={backgroundColor} />
                    )}
                  </div>
                )}
                <div className="flex flex-col gap-2">
                  {post.category && (
                    <p className="text-sm font-semibold" style={{ color: accentColor }}>
                      {post.category}
                    </p>
                  )}
                  <PostTitle className={`font-semibold tracking-tight text-balance ${featured ? "text-2xl @4xl:text-3xl" : "text-xl"}`}>
                    <a
                      href={safeHref(post.href)}
                      className="underline-offset-4 outline-none group-hover:underline after:absolute after:inset-0 after:rounded-[var(--bl-radius)] focus-visible:after:outline-2 focus-visible:after:outline-offset-4 focus-visible:after:outline-[var(--bl-accent)]"
                      style={{ "--bl-accent": accentColor, "--bl-radius": `${borderRadius}px` } as CSSProperties}
                    >
                      {post.title}
                    </a>
                  </PostTitle>
                  {post.excerpt && (
                    <p className="leading-relaxed text-pretty" style={{ color: mutedColor }}>
                      {post.excerpt}
                    </p>
                  )}
                  <p className="mt-1 flex flex-wrap gap-x-2 text-sm" style={{ color: mutedColor }}>
                    {post.author && <span>{post.author}</span>}
                    {post.author && <span aria-hidden="true">·</span>}
                    <time dateTime={post.date}>{formatDay(post.date)}</time>
                  </p>
                </div>
              </article>
            </li>
          );
        })}
      </ul>
    </BlockShell>
  );
}
