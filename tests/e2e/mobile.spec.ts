import { expect, test } from "@playwright/test";

// iPhone 16 size (393 x 852 CSS px).
test.use({ viewport: { width: 393, height: 852 }, hasTouch: true });

for (const path of ["/", "/components", "/docs", "/components/dock", "/components/sidebar", "/components/mega-menu", "/components/drawer", "/components/context-menu"]) {
  test(`${path} doesn't scroll sideways on a phone`, async ({ page }) => {
    await page.goto(path);
    const { scrollWidth, clientWidth } = await page.evaluate(() => ({
      scrollWidth: document.documentElement.scrollWidth,
      clientWidth: document.documentElement.clientWidth,
    }));
    expect(scrollWidth).toBeLessThanOrEqual(clientWidth);
  });
}

// WCAG 1.4.10: 320px is a 1280px window at 400% zoom.
for (const path of ["/", "/components", "/components/tabs", "/colors", "/colors/cobalt", "/colors/brands/gilded", "/colors/playground", "/fonts", "/fonts/inter", "/fonts/pairings", "/docs/brand-kit", "/nope"]) {
  test(`${path} fits a 320px screen`, async ({ page }) => {
    await page.setViewportSize({ width: 320, height: 640 });
    await page.goto(path);
    await expect
      .poll(() => page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth))
      .toBeLessThanOrEqual(0);
  });
}

test("cards don't keep their old width when the window narrows", async ({ page }) => {
  await page.setViewportSize({ width: 768, height: 800 });
  await page.goto("/fonts");
  await expect(page.getByRole("heading", { level: 1 })).toBeVisible();
  await page.setViewportSize({ width: 320, height: 800 });
  await expect
    .poll(() => page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth))
    .toBeLessThanOrEqual(0);
});

test("the mobile menu opens, navigates and closes", async ({ page }) => {
  await page.goto("/");
  const menu = page.getByRole("button", { name: "Menu" });
  await expect(menu).toHaveAttribute("aria-expanded", "false");

  await menu.click();
  await expect(menu).toHaveAttribute("aria-expanded", "true");
  const nav = page.getByRole("navigation", { name: "Main" });
  await nav.getByRole("link", { name: "Docs" }).click();

  await expect(page).toHaveURL(/\/docs$/);
  await expect(menu).toHaveAttribute("aria-expanded", "false");

  await menu.click();
  await page.keyboard.press("Escape");
  await expect(menu).toHaveAttribute("aria-expanded", "false");
  await expect(menu).toBeFocused();
});
