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

test("the typeface gallery filters and previews your own text", async ({ page }) => {
  await page.goto("/fonts");
  await expect(page.getByRole("status").filter({ hasText: "48 typefaces" })).toBeVisible();

  await page.getByLabel("Style").selectOption("mono");
  await expect(page.getByText("5 of 48 typefaces")).toBeVisible();
  await page.getByLabel("Good for").selectOption("body");
  await expect(page.getByText("No typeface matches all three.")).toBeVisible();
  await page.getByRole("button", { name: "Clear filters" }).click();
  await expect(page.getByText("48 typefaces", { exact: true })).toBeVisible();

  await page.getByLabel("Preview text").fill("Hello bakery");
  await expect(page.getByRole("link", { name: /^Fraunces/ })).toContainText("Hello bakery");
});

test("a pairing becomes the brand kit: the studio previews it and gives install steps", async ({ page }) => {
  const google: string[] = [];
  page.on("request", (request) => {
    if (request.url().includes("fonts.googleapis.com") || request.url().includes("fonts.gstatic.com")) google.push(request.url());
  });

  await page.goto("/fonts/pairings/sunday-kitchen");
  await page.getByRole("button", { name: "Use these fonts in my brand kit" }).click();
  await expect(page.getByText("Sunday kitchen fonts are in your brand kit")).toBeVisible();

  await page.goto("/components/hero-section");
  await expect(page.locator("iframe[data-ready]")).toBeAttached();
  await expect(page.getByLabel("Preview font")).toContainText("Font: brand kit (Fraunces + Work Sans)");

  const main = page.frameLocator('iframe[title="Hero Section preview"]').locator("main");
  await expect(main).toHaveAttribute("data-font", "work-sans");
  await expect(main).toHaveAttribute("data-heading-font", "fraunces");
  const heading = main.getByRole("heading").first();
  await expect.poll(() => heading.evaluate((element) => getComputedStyle(element).fontFamily)).toContain("Fraunces");
  await expect
    .poll(() => main.evaluate(() => document.fonts.check('600 32px "Fraunces"')), { timeout: 15_000 })
    .toBe(true);

  await page.getByRole("button", { name: "Font", exact: true }).click();
  await expect(page.locator("pre").first()).toContainText('import { Fraunces, Work_Sans } from "next/font/google";');
  expect(google).toEqual([]);
});

test("the color playground matches fonts to the colors and saves both in the brand kit", async ({ page }) => {
  await page.goto("/colors/playground?palette=sunday-kitchen");
  const own = page.getByRole("button", { name: /^Sunday kitchen/ });
  await expect(own).toHaveAttribute("aria-pressed", "true");
  await expect(own).toContainText("Chosen for the Sunday Kitchen palette.");
  await expect(page).toHaveURL(/heading=fraunces&body=work-sans/);

  // Live examples use the fonts.
  const examples = page.locator("[data-heading-font]").filter({ has: page.getByRole("heading") }).first();
  await expect
    .poll(() => examples.getByRole("heading").first().evaluate((element) => getComputedStyle(element).fontFamily))
    .toContain("Fraunces");

  // A body match from the list.
  await page.getByRole("list", { name: "Matches for body text" }).getByRole("button", { name: /^Karla for body text/ }).click();
  await expect(page).toHaveURL(/body=karla/);
  await expect(page.getByRole("status").filter({ hasText: "Body text: Karla." })).toBeAttached();

  await page.getByRole("button", { name: "Use as my brand kit" }).click();
  await page.goto("/components/hero-section");
  await expect(page.getByLabel("Preview font")).toContainText("Font: brand kit (Fraunces + Karla)");
});

test("a palette page suggests two pairings and sets its samples in the one you choose", async ({ page }) => {
  await page.goto("/colors/brands/sunday-kitchen");
  const fonts = page.locator("#fonts");
  const choices = fonts.getByRole("button");
  await expect(choices).toHaveCount(2);
  await expect(choices.first()).toHaveAttribute("aria-pressed", "true");
  await expect(choices.first()).toContainText("Chosen for the Sunday Kitchen palette.");

  const heading = page.locator("#examples [data-heading-font]").getByRole("heading").first();
  await expect.poll(() => heading.evaluate((element) => getComputedStyle(element).fontFamily)).toContain("Fraunces");

  await choices.nth(1).click();
  await expect(choices.nth(1)).toHaveAttribute("aria-pressed", "true");
  await expect.poll(() => heading.evaluate((element) => getComputedStyle(element).fontFamily)).not.toContain("Fraunces");
  await expect(fonts.getByRole("status")).toContainText("Samples are set in");
});
