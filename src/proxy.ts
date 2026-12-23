import { NextResponse, type NextRequest } from "next/server";

// Relative, not "@/": Turbopack treats the pnpm workspace as its root, so the
// export test apps (tests/fixtures/*) also pick this file up, without our alias.
import { colorSlugs, componentSlugs, fontSlugs, pairingSlugs, paletteSlugs } from "./registry/slugs.generated";

/** Every address with a slug, and the slugs that exist. */
const known: [prefix: string, slugs: ReadonlySet<string>][] = [
  // Longest first: /colors/brands/x is a palette, /colors/brands a page.
  ["/colors/brands/", paletteSlugs],
  ["/fonts/pairings/", pairingSlugs],
  ["/colors/", new Set([...colorSlugs, "brands", "wizard", "playground"])],
  ["/fonts/", new Set([...fontSlugs, "pairings"])],
  ["/components/", componentSlugs],
  ["/preview/", componentSlugs],
];

/**
 * Unknown components, colors, palettes, fonts and pairings get a real 404
 * status. With Cache Components the page streams its prerendered frame
 * first, which fixes the status at 200 before the page can call notFound()
 * (it then only adds noindex). Checking the slug here, before rendering,
 * keeps the status honest for crawlers and analytics.
 * It's a set lookup against generated lists: no component code is loaded.
 */
export function proxy(request: NextRequest) {
  const { pathname } = request.nextUrl;
  const match = known.find(([prefix]) => pathname.startsWith(prefix));
  if (!match || match[1].has(pathname.slice(match[0].length).replace(/\/$/, ""))) return;
  // An unmatched path renders the site's not-found page with a 404 status.
  return NextResponse.rewrite(new URL("/_no-such-page", request.url));
}

export const config = {
  matcher: [
    "/components/:slug",
    "/preview/:slug",
    "/colors/:slug",
    "/colors/brands/:slug",
    "/fonts/:slug",
    "/fonts/pairings/:slug",
  ],
};
