import { NextResponse, type NextRequest } from "next/server";

// Relative, not "@/": Turbopack treats the pnpm workspace as its root, so the
// export test apps (tests/fixtures/*) also pick this file up, without our alias.
import { componentSlugs } from "./registry/slugs.generated";

/**
 * Unknown components get a real 404 status. With Cache Components the page
 * streams its prerendered frame first, which fixes the status at 200 before
 * the page can call notFound() (it then only adds noindex). Checking the slug
 * here, before rendering, keeps the status honest for crawlers and analytics.
 * It's a set lookup against a generated list: no component code is loaded.
 */
export function proxy(request: NextRequest) {
  const slug = request.nextUrl.pathname.split("/")[2] ?? "";
  if (componentSlugs.has(slug)) return;
  // An unmatched path renders the site's not-found page with a 404 status.
  return NextResponse.rewrite(new URL("/_not-found-component", request.url));
}

export const config = {
  matcher: ["/components/:slug", "/preview/:slug"],
};
