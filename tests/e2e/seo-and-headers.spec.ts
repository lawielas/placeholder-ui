import { expect, test } from "@playwright/test";

import { componentSources } from "../../src/registry/sources.generated";

// These check HTTP responses, which don't depend on the browser engine.
test.skip(({ browserName }) => browserName !== "chromium", "HTTP checks run once");

test("pages can't be framed, previews only by the studio", async ({ request }) => {
  const page = await request.get("/components/alert");
  expect(page.headers()["x-frame-options"]).toBe("DENY");
  expect(page.headers()["content-security-policy"]).toBe("frame-ancestors 'none'");
  expect(page.headers()["x-content-type-options"]).toBe("nosniff");
  expect(page.headers()["referrer-policy"]).toBe("strict-origin-when-cross-origin");
  expect(page.headers()["content-security-policy-report-only"]).toContain("object-src 'none'");

  const preview = await request.get("/preview/alert");
  expect(preview.headers()["x-frame-options"]).toBe("SAMEORIGIN");
  expect(preview.headers()["content-security-policy"]).toBe("frame-ancestors 'self'");
});

test("the studio still embeds its preview under these headers", async ({ page }) => {
  await page.goto("/components/alert");
  await expect(page.locator("iframe[data-ready]")).toBeAttached();
  await expect(page.frameLocator("iframe").getByRole("status")).toBeVisible();
});

test("robots.txt keeps previews out and points to the sitemap", async ({ request }) => {
  const robots = await (await request.get("/robots.txt")).text();
  expect(robots).toContain("Disallow: /preview/");
  expect(robots).toMatch(/Sitemap: .*\/sitemap\.xml/);
});

test("the sitemap lists every component and no previews", async ({ request }) => {
  const sitemap = await (await request.get("/sitemap.xml")).text();
  for (const slug of Object.keys(componentSources)) {
    expect(sitemap).toContain(`/components/${slug}</loc>`);
  }
  expect(sitemap).not.toContain("/preview/");
});

test("component pages have a canonical URL and a generated social image", async ({ page, request }) => {
  await page.goto("/components/glass-card?blur=30");

  const canonical = await page.locator('link[rel="canonical"]').getAttribute("href");
  expect(canonical).toMatch(/\/components\/glass-card$/);

  const image = await page.locator('meta[property="og:image"]').getAttribute("content");
  const imagePath = new URL(image!).pathname;
  const response = await request.get(imagePath);
  expect(response.status()).toBe(200);
  expect(response.headers()["content-type"]).toBe("image/png");
});

test("the site has its own icons", async ({ request }) => {
  const icon = await request.get("/icon.svg");
  expect(icon.headers()["content-type"]).toContain("image/svg+xml");
  expect(await icon.text()).toContain("#6D28D9");

  const apple = await request.get("/apple-icon");
  expect(apple.headers()["content-type"]).toBe("image/png");
});

test("every kind of page has its own social image", async ({ page, request }) => {
  for (const path of ["/colors/cobalt", "/colors/playground", "/colors/brands/gilded", "/fonts/inter", "/fonts/pairings/quiet-product"]) {
    await page.goto(path);
    const image = await page.locator('meta[property="og:image"]').getAttribute("content");
    expect(image, path).toContain(`${path}/opengraph-image`);
    const response = await request.get(new URL(image!).pathname);
    expect(response.headers()["content-type"], path).toBe("image/png");
  }
});

test("components install from a shadcn registry address, settings included", async ({ request }) => {
  const response = await request.get("/r/gradient-button.json?label=Buy+now&borderRadius=oops");
  const item = await response.json();
  expect(item.type).toBe("registry:ui");
  expect(item.files[0].content).toContain('label: "Buy now"');
  expect(item.docs).toContain("borderRadius");

  const index = await (await request.get("/r/registry.json")).json();
  expect(index.items).toHaveLength(Object.keys(componentSources).length);
});

test("llms.txt lists every component", async ({ request }) => {
  const text = await (await request.get("/llms.txt")).text();
  for (const slug of Object.keys(componentSources)) expect(text).toContain(`/components/${slug})`);
});

test("unknown pages return a real 404 (checked before streaming starts)", async ({ request }) => {
  for (const path of [
    "/nope",
    "/components/nope",
    "/preview/nope",
    "/components/constructor",
    "/colors/nope",
    "/colors/brands/nope",
    "/fonts/nope",
    "/fonts/pairings/nope",
    "/r/nope.json",
  ]) {
    expect((await request.get(path)).status(), path).toBe(404);
  }
  for (const path of [
    "/components/glass-card",
    "/preview/glass-card",
    "/components",
    "/colors/cobalt",
    "/colors/brands",
    "/colors/wizard",
    "/colors/playground",
    "/colors/brands/gilded",
    "/fonts/inter",
    "/fonts/pairings",
    "/fonts/pairings/quiet-product",
  ]) {
    expect((await request.get(path)).status(), path).toBe(200);
  }
});
