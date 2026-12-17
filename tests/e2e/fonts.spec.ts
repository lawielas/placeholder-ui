import { expect, test } from "@playwright/test";

test("a preview font loads in the preview and gives install steps", async ({ page }) => {
  await page.goto("/components/gradient-button");
  await expect(page.locator("iframe[data-ready]")).toBeAttached();

  await page.getByLabel("Preview font").selectOption("fraunces");
  await expect(page).toHaveURL(/typeface=fraunces/);

  const preview = page.frameLocator('iframe[title="Gradient Button preview"]');
  await expect(preview.locator("main")).toHaveAttribute("data-font", "fraunces");
  // The font really loaded (not just named).
  await expect
    .poll(() => preview.locator("main").evaluate(() => document.fonts.check('16px "Fraunces"')), { timeout: 15_000 })
    .toBe(true);

  await page.getByRole("button", { name: "Font", exact: true }).click();
  await expect(page.locator("pre").first()).toContainText('import { Fraunces } from "next/font/google";');

  // A shared link keeps the font.
  await page.reload();
  await expect(page.getByLabel("Preview font")).toHaveValue("fraunces");
  await expect(preview.locator("main")).toHaveAttribute("data-font", "fraunces");
});

test("the default makes no request to Google Fonts", async ({ page }) => {
  const google: string[] = [];
  page.on("request", (request) => {
    if (request.url().includes("fonts.googleapis.com") || request.url().includes("fonts.gstatic.com")) google.push(request.url());
  });
  await page.goto("/components/gradient-button");
  await expect(page.locator("iframe[data-ready]")).toBeAttached();
  await page.waitForTimeout(500);
  expect(google).toEqual([]);
});

for (const [id, family] of [
  ["poppins", "Poppins"],
  ["nunito", "Nunito"],
]) {
  test(`${family} loads in the preview`, async ({ page }) => {
    await page.goto(`/components/gradient-button?typeface=${id}`);
    const preview = page.frameLocator('iframe[title="Gradient Button preview"]');
    await expect(preview.locator("main")).toHaveAttribute("data-font", id);
    await expect
      .poll(() => preview.locator("main").evaluate((_, name) => document.fonts.check(`600 16px "${name}"`), family), { timeout: 15_000 })
      .toBe(true);
  });
}

test("code-styled text follows a monospace pick, but stays monospace otherwise", async ({ page }) => {
  const codeFont = async (typeface: string) => {
    await page.goto(`/components/copy-button?typeface=${typeface}`);
    const preview = page.frameLocator('iframe[title="Copy Button preview"]');
    await expect(preview.locator("main")).toHaveAttribute("data-font", typeface);
    return preview.locator("code").evaluate((code) => getComputedStyle(code).fontFamily);
  };
  expect(await codeFont("jetbrains-mono")).toContain("JetBrains Mono");
  const withSans = await codeFont("poppins");
  expect(withSans).not.toContain("Poppins");
  expect(withSans).toMatch(/mono/i);
});
