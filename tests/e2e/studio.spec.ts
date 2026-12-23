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
  const filter = sidebar.getByRole("searchbox", { name: "Filter components" });
  // Typing before the page has hydrated can be lost on a slow machine, so
  // type again until the list responds.
  await expect(async () => {
    await filter.fill("button");
    await expect(sidebar.getByRole("link", { name: "Glass Card" })).toHaveCount(0, { timeout: 1000 });
  }).toPass();
  await expect(sidebar.getByRole("link", { name: "Hold Button" })).toBeVisible();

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

test("forms work inside the sandboxed preview", async ({ page }) => {
  // A sandbox without allow-forms silently drops the submit event.
  await page.goto("/components/sign-in-form");
  const signIn = page.frameLocator('iframe[title="Sign In & Sign Up preview"]');
  await signIn.locator('button[type="submit"]').click();
  await expect(signIn.getByLabel("Email")).toBeFocused();
  await expect(signIn.getByText("Enter your email address.")).toBeVisible();

  await page.goto("/components/settings-panel");
  const settings = page.frameLocator('iframe[title="Settings Panel preview"]');
  await settings.getByRole("button", { name: "Save changes" }).click();
  await expect(settings.getByRole("status")).toHaveText("Changes saved.");
});

test("list settings: add a row and it shows in the preview and the code", async ({ page }) => {
  await page.goto("/components/tabs");
  await page.getByRole("button", { name: "Add tab" }).click();
  await expect(page.getByLabel("Tab 5", { exact: true })).toBeFocused();
  await page.getByLabel("Tab 5", { exact: true }).fill("Changelog");
  const preview = page.frameLocator('iframe[title="Tabs preview"]');
  await expect(preview.getByRole("tab", { name: "Changelog" })).toBeVisible();
  await expect(page.locator("pre", { hasText: "export function" })).toContainText('"Changelog"');
  expect(new URL(page.url()).searchParams.get("labels")).toContain("Changelog");
});

test("icon picker: search and pick any icon", async ({ page }) => {
  await page.goto("/components/feature-grid");
  await page.getByRole("button", { name: "Feature 1, Icon" }).click();
  const dialog = page.getByRole("dialog", { name: "Feature 1 icon" });
  await expect(dialog.getByRole("searchbox", { name: "Search icons" })).toBeFocused();
  await dialog.getByRole("searchbox").fill("rocket");
  await dialog.getByRole("button", { name: "rocket", exact: true }).click();
  await expect(dialog).toBeHidden();
  await expect(page.getByRole("button", { name: "Feature 1, Icon" })).toContainText("rocket");
});

test("How it works explains a complex component", async ({ page }) => {
  await page.goto("/components/sign-in-form");
  await page.getByRole("button", { name: "How it works" }).click();
  const dialog = page.getByRole("dialog", { name: "How Sign In & Sign Up works" });
  await expect(dialog.getByRole("heading", { name: /inert-safe switch/ })).toBeVisible();
  await page.keyboard.press("Escape");
  await expect(dialog).toBeHidden();
});

test("logo upload: an image replaces the sample mark; wrong files are refused", async ({ page }) => {
  await page.goto("/components/site-footer");
  await expect(page.locator("iframe[data-ready]")).toBeAttached();
  const logo = page.getByLabel("Logo", { exact: true });
  await expect(logo).toHaveAccessibleDescription(/PNG, JPEG, WebP, SVG, up to 64 KB/);

  await logo.setInputFiles({ name: "notes.txt", mimeType: "text/plain", buffer: Buffer.from("hi") });
  await expect(page.getByRole("alert").filter({ hasText: "notes.txt" })).toHaveText(
    "notes.txt isn't a supported image. Use PNG, JPEG, WebP, SVG.",
  );

  const svg = '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 10 10"><circle cx="5" cy="5" r="5" fill="teal"/></svg>';
  await logo.setInputFiles({ name: "nebula.svg", mimeType: "image/svg+xml", buffer: Buffer.from(svg) });
  const preview = page.frameLocator('iframe[title="Site Footer preview"]');
  await expect(preview.locator('img[src^="data:image/svg+xml;base64,"]')).toBeVisible();
  await expect(page.locator("pre", { hasText: "export function" })).toContainText("data:image/svg+xml;base64,");
  await expect(page.getByText("nebula.svg is in use.")).toBeVisible();
});

