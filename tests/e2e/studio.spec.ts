import { expect, test } from "@playwright/test";

test("Open studio opens a blank studio; the sidebar switches components", async ({ page }) => {
  await page.goto("/");
  await page.getByRole("banner").getByRole("link", { name: "Open studio" }).click();
  await expect(page).toHaveURL(/\/studio$/);
  await expect(page.getByRole("heading", { level: 1, name: "Pick a component to customize" })).toBeVisible();

  const sidebar = page.getByRole("complementary", { name: "Components" });
  await sidebar.getByRole("link", { name: "Glass Card" }).click();
  await expect(page).toHaveURL(/\/components\/glass-card$/);
  await expect(page.getByRole("heading", { level: 1, name: "Glass Card" })).toBeVisible();
  await expect(sidebar.getByRole("link", { name: "Glass Card" })).toHaveAttribute("aria-current", "page");
});

test("settings don't leak between components when switching in the sidebar", async ({ page }) => {
  await page.goto("/components/gradient-button?label=Leaky");
  await expect(page).toHaveURL(/label=Leaky/);

  const sidebar = page.getByRole("complementary", { name: "Components" });
  await sidebar.getByRole("link", { name: "Shimmer Button" }).click();
  await expect(page.getByRole("heading", { level: 1, name: "Shimmer Button" })).toBeVisible();
  await expect(page).toHaveURL(/\/components\/shimmer-button$/);
  await expect(page.locator("pre").first()).not.toContainText("Leaky");
});

test("the filter narrows the list and the sidebar collapses (remembered)", async ({ page }) => {
  await page.goto("/studio");
  const sidebar = page.getByRole("complementary", { name: "Components" });
  await sidebar.getByRole("searchbox", { name: "Filter components" }).fill("button");
  await expect(sidebar.getByRole("link", { name: "Hold Button" })).toBeVisible();
  await expect(sidebar.getByRole("link", { name: "Glass Card" })).toHaveCount(0);

  await sidebar.getByRole("button", { name: "Hide components" }).click();
  await expect(sidebar.getByRole("button", { name: "Show components" })).toHaveAttribute("aria-expanded", "false");
  await page.reload();
  await expect(sidebar.getByRole("button", { name: "Show components" })).toBeVisible();
  await sidebar.getByRole("button", { name: "Show components" }).click();
  await expect(sidebar.getByRole("link", { name: "Glass Card" })).toBeVisible();
});

test("on a phone, the components open in a dialog", async ({ page }) => {
  await page.setViewportSize({ width: 393, height: 852 });
  await page.goto("/studio");
  await page.getByRole("button", { name: /^Components/ }).click();
  const dialog = page.getByRole("dialog", { name: "Components" });
  await expect(dialog).toBeVisible();
  await dialog.getByRole("link", { name: "Dock" }).click();
  await expect(page).toHaveURL(/\/components\/dock$/);
  await expect(dialog).toBeHidden();
});

test("the blank studio offers to continue the last component", async ({ page }) => {
  await page.goto("/components/glass-card?heading=Hello+there");
  // The studio saves itself once it has loaded; wait for that, not just the URL.
  await expect
    .poll(() => page.evaluate(() => localStorage.getItem("pui:last-studio")))
    .toContain("glass-card");

  await page.goto("/studio");
  const resume = page.getByRole("link", { name: /Continue where you left off/ });
  await expect(resume).toContainText("Glass Card");
  await resume.click();
  await expect(page).toHaveURL(/\/components\/glass-card\?heading=Hello\+there$/);
});
