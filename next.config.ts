import type { NextConfig } from "next";

/**
 * Content Security Policy (report-only for now: logs violations without
 * blocking). Static pages can't carry nonces and components use inline
 * styles, so scripts and styles allow 'unsafe-inline'. Tighten once real
 * reports are reviewed. `preview` loosens it for the studio preview only:
 * Google Fonts (to preview a font someone picks) and https images (e.g. the
 * Compare Slider showing image URLs pasted into the studio).
 */
function contentSecurityPolicy({ preview = false } = {}) {
  return [
    "default-src 'self'",
    "script-src 'self' 'unsafe-inline'",
    `style-src 'self' 'unsafe-inline'${preview ? " https://fonts.googleapis.com" : ""}`,
    `img-src 'self' data: blob:${preview ? " https:" : ""}`,
    `font-src 'self'${preview ? " https://fonts.gstatic.com" : ""}`,
    "connect-src 'self'",
    "frame-src 'self'",
    "object-src 'none'",
    "base-uri 'self'",
    "form-action 'self'",
  ].join("; ");
}

/** Headers for every response. */
function baseHeaders({ preview = false } = {}) {
  return [
    { key: "X-Content-Type-Options", value: "nosniff" },
    { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
    { key: "Permissions-Policy", value: "camera=(), microphone=(), geolocation=()" },
    { key: "Strict-Transport-Security", value: "max-age=63072000; includeSubDomains" },
    { key: "Content-Security-Policy-Report-Only", value: contentSecurityPolicy({ preview }) },
  ];
}

const nextConfig: NextConfig = {
  cacheComponents: true,
  partialPrefetching: true,
  // Social images read their font from disk at request time on Vercel.
  outputFileTracingIncludes: {
    "/**/opengraph-image*": ["./assets/fonts/**/*"],
  },
  turbopack: {
    rules: {
      "*.css": {
        loaders: ["@tailwindcss/turbopack"],
        as: "*.css",
      },
    },
  },
  async headers() {
    return [
      {
        // The isolated previews may only be framed by our own studio.
        source: "/preview/:path*",
        headers: [
          ...baseHeaders({ preview: true }),
          { key: "Content-Security-Policy", value: "frame-ancestors 'self'" },
          { key: "X-Frame-Options", value: "SAMEORIGIN" },
        ],
      },
      {
        // Everything else may not be framed at all (clickjacking).
        source: "/((?!preview/).*)",
        headers: [
          ...baseHeaders(),
          { key: "Content-Security-Policy", value: "frame-ancestors 'none'" },
          { key: "X-Frame-Options", value: "DENY" },
        ],
      },
    ];
  },
};

export default nextConfig;
