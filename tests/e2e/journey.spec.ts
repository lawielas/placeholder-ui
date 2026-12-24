import { expect, test } from "@playwright/test";

test("discover, customize and copy a component", async ({ page, browserName, context }) => {
  await page.goto("/");
  await page.getByRole("link", { name: "Explore components" }).click();
  await expect(page).toHaveURL(/\/components$/);

  await page.getByRole("searchbox", { name: "Search components" }).fill("switch");
  await expect(page.getByRole("heading", { name: "Animated Switch" })).toBeVisible();
  await expect(page.getByRole("heading", { name: "Gradient Button" })).toBeHidden();

  await page.getByRole("link", { name: "Animated Switch", exact: true }).click();
  await expect(page.getByRole("heading", { level: 1, name: "Animated Switch" })).toBeVisible();
  await expect(page.locator("iframe[data-ready]")).toBeAttached();

  await page.getByLabel("Label", { exact: true }).fill("Dark mode");

  // The isolated preview and the exported code both follow the change.
  const preview = page.frameLocator('iframe[title="Animated Switch preview"]');
  await expect(preview.getByRole("switch", { name: "Dark mode" })).toBeVisible();
  const code = page.getByRole("region", { name: "Code" }).locator("code");
  await expect(code).toContainText('label: "Dark mode",');
  await expect(page).toHaveURL(/label=Dark\+mode/);

  if (browserName === "chromium") {
    await context.grantPermissions(["clipboard-read", "clipboard-write"]);
    await page.getByRole("button", { name: "Copy code" }).click();
    await expect(page.getByRole("button", { name: "Copied!" })).toBeVisible();
    const copied = await page.evaluate(() => navigator.clipboard.readText());
    expect(copied).toContain('label: "Dark mode",');
    expect(copied).toContain("export function AnimatedSwitch");
  }
});

/** Hide the studio sidebar, so the "Full" preview gets the whole width (desktop layouts). */
async function hideSidebar(page: import("@playwright/test").Page) {
  await page.addInitScript(() => localStorage.setItem("pui:studio-sidebar-collapsed", "true"));
}

test("a shared link restores the configuration", async ({ page }) => {
  await hideSidebar(page);
  await page.goto("/components/navbar?brand=Nebula&links=Home%2C+Docs");
  await expect(page.locator("iframe[data-ready]")).toBeAttached();

  await expect(page.getByLabel("Brand", { exact: true })).toHaveValue("Nebula");
  const preview = page.frameLocator('iframe[title="Navbar preview"]');
  await expect(preview.getByRole("link", { name: "Nebula" })).toBeVisible();
  await expect(preview.getByRole("navigation", { name: "Main", exact: true }).getByRole("link")).toHaveText(["Home", "Docs"]);
});

test("the mobile viewport collapses the navbar into a menu", async ({ page }) => {
  await hideSidebar(page);
  await page.goto("/components/navbar");
  await expect(page.locator("iframe[data-ready]")).toBeAttached();
  const preview = page.frameLocator('iframe[title="Navbar preview"]');
  await expect(preview.getByRole("button", { name: "Open menu" })).toBeHidden();

  await page.getByRole("button", { name: "Mobile 375" }).click();

  const toggle = preview.getByRole("button", { name: "Open menu" });
  await expect(toggle).toBeVisible();
  await toggle.click();
  await expect(preview.getByRole("navigation", { name: "Main mobile" })).toBeVisible();
});

test("the contrast checker fixes a failing color", async ({ page }) => {
  await page.goto("/components/navbar?mutedColor=%23D6D3D1");
  await expect(page.locator("iframe[data-ready]")).toBeAttached();
  const contrast = page.getByRole("group", { name: "Contrast" });
  await expect(contrast.getByText("1 below AA")).toBeVisible();

  await contrast.getByRole("button", { name: /^Fix Links: use #/ }).click();

  await expect(contrast.getByText("All pass AA")).toBeVisible();
  await expect(page).toHaveURL(/mutedColor=%23[0-9A-F]{6}/);
});

test("unknown components show the not-found page", async ({ page }) => {
  await page.goto("/components/does-not-exist");
  await expect(page.getByRole("heading", { name: "There's nothing at this address" })).toBeVisible();
});
