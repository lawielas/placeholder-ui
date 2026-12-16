/**
 * The site's absolute URL, for canonical links, the sitemap and social
 * images. Resolved at build time (server only):
 *
 * 1. NEXT_PUBLIC_SITE_URL (set this to your custom domain)
 * 2. Vercel production: the project's production domain
 * 3. Vercel preview: this deployment's URL
 * 4. Local development
 */
export function resolveSiteUrl(env: Record<string, string | undefined> = process.env) {
  const explicit = env.NEXT_PUBLIC_SITE_URL?.trim();
  if (explicit) return explicit.replace(/\/+$/, "");

  if (env.VERCEL_ENV === "production" && env.VERCEL_PROJECT_PRODUCTION_URL) {
    return `https://${env.VERCEL_PROJECT_PRODUCTION_URL}`;
  }
  if (env.VERCEL_URL) return `https://${env.VERCEL_URL}`;

  return "http://localhost:3000";
}

/** Only production should be indexed; preview deployments must not compete with it. */
export function isIndexable(env: Record<string, string | undefined> = process.env) {
  return env.VERCEL_ENV === undefined || env.VERCEL_ENV === "production";
}

export const siteUrl = resolveSiteUrl();
