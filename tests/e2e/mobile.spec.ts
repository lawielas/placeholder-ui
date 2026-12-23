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
