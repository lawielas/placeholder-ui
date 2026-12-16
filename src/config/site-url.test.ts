import { describe, expect, it } from "vitest";

import { isIndexable, resolveSiteUrl } from "./site-url";

describe("resolveSiteUrl", () => {
  it("prefers an explicit site URL and trims trailing slashes", () => {
    expect(resolveSiteUrl({ NEXT_PUBLIC_SITE_URL: "https://ui.example.com/", VERCEL_URL: "x.vercel.app" })).toBe(
      "https://ui.example.com",
    );
  });

  it("uses the production domain in Vercel production", () => {
    expect(
      resolveSiteUrl({
        VERCEL_ENV: "production",
        VERCEL_PROJECT_PRODUCTION_URL: "placeholder-ui.vercel.app",
        VERCEL_URL: "placeholder-ui-abc123.vercel.app",
      }),
    ).toBe("https://placeholder-ui.vercel.app");
  });

  it("uses the deployment URL for previews", () => {
    expect(
      resolveSiteUrl({
        VERCEL_ENV: "preview",
        VERCEL_PROJECT_PRODUCTION_URL: "placeholder-ui.vercel.app",
        VERCEL_URL: "placeholder-ui-git-develop.vercel.app",
      }),
    ).toBe("https://placeholder-ui-git-develop.vercel.app");
  });

  it("falls back to localhost", () => {
    expect(resolveSiteUrl({})).toBe("http://localhost:3000");
  });
});

describe("isIndexable", () => {
  it("indexes production and local builds, never previews", () => {
    expect(isIndexable({ VERCEL_ENV: "production" })).toBe(true);
    expect(isIndexable({})).toBe(true);
    expect(isIndexable({ VERCEL_ENV: "preview" })).toBe(false);
    expect(isIndexable({ VERCEL_ENV: "development" })).toBe(false);
  });
});
