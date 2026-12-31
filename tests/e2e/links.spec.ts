import { expect, test, type Page } from "@playwright/test";

// Next.js writes the address it remembers whenever its own state changes, on its
// own time. A refresh makes that happen now; the shareable part has to survive it.
async function letNextUpdate(page: Page) {
  const updated = page.waitForResponse((response) => response.request().headers()["rsc"] === "1");
  await page.evaluate(() => (window as unknown as { next: { router: { refresh(): void } } }).next.router.refresh());
  await updated;
  // Let it draw, then read the address.
  await page.waitForTimeout(500);
}

test("the playground's link keeps every color when Next.js updates", async ({ page }) => {
  await page.goto("/colors/cobalt");
  await page.getByRole("link", { name: /^Customize/ }).click();
  await expect(page).toHaveURL(/accent=cobalt/);
  const link = page.url();
  await letNextUpdate(page);
  expect(page.url()).toBe(link);
  await page.goBack();
  await expect(page).toHaveURL(/\/colors\/cobalt$/);
  await page.goForward();
  await expect(page).toHaveURL(link);
});

test("the studio's link keeps its settings when Next.js updates", async ({ page }) => {
  await page.goto("/components/gradient-button");
  await expect(page.locator("iframe[data-ready]")).toBeAttached();
  await page.getByLabel("Preview font").selectOption("lora");
  await page.getByRole("group", { name: "Presets" }).getByRole("button").last().click();
  await expect(page).toHaveURL(/\?.+&typeface=lora|typeface=lora&/);
  const link = page.url();
  await letNextUpdate(page);
  expect(page.url()).toBe(link);
  // Moving on leaves the settings behind, and Back brings them back.
  await page.getByRole("complementary", { name: "Components" }).getByRole("link", { name: "Shimmer Button" }).click();
  await expect(page).toHaveURL(/\/components\/shimmer-button$/);
  await page.goBack();
  await expect(page).toHaveURL(link);
});
