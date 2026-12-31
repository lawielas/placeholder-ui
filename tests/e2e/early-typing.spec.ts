import { expect, test } from "@playwright/test";

// On a slow connection people type before the page's scripts have loaded.
for (const { path, text, gone } of [
  { path: "/studio", text: "button", gone: "Glass Card" },
  { path: "/components", text: "calendar", gone: "Accordion" },
  { path: "/colors", text: "zzzz", gone: "Ocean" },
]) {
  test(`${path}: text typed before the page has loaded still filters`, async ({ page }) => {
    let release = () => {};
    const ready = new Promise<void>((resolve) => (release = resolve));
    await page.route("**/_next/static/**/*.js*", async (route) => {
      await ready;
      await route.continue();
    });
    await page.goto(path, { waitUntil: "commit" });
    const search = page.getByRole("searchbox").first();
    const link = page.getByRole("main").or(page.getByRole("complementary")).getByRole("link", { name: new RegExp(`^${gone}`) });
    await search.fill(text);
    await expect(link.first()).toBeVisible();
    release();
    await expect(link).toHaveCount(0);
    await expect(search).toHaveValue(text);
  });
}
