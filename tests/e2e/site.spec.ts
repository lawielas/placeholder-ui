import { expect, test } from "@playwright/test";

test("search opens with the keyboard, finds across the site and goes there", async ({ page }) => {
  await page.goto("/docs");
  await expect(async () => {
    await page.keyboard.press("Control+k");
    await expect(page.getByRole("dialog", { name: "Search the site" })).toBeVisible({ timeout: 1000 });
  }).toPass();
  const input = page.getByRole("combobox");
  await expect(input).toBeFocused();

  await input.fill("#1f4fd1");
  await expect(page.getByRole("option")).toHaveText([/Cobalt/]);
  await page.keyboard.press("Enter");
  await expect(page).toHaveURL(/\/colors\/cobalt$/);
  await expect(page.getByRole("dialog")).toBeHidden();
});

test("on the gallery, Ctrl+K opens the site search only, not the demo palette", async ({ page }) => {
  await page.goto("/components");
  await expect(async () => {
    await page.keyboard.press("Control+k");
    await expect(page.locator("dialog[open]")).toHaveCount(1, { timeout: 1000 });
  }).toPass();
  await expect(page.locator("dialog[open]")).toHaveAttribute("aria-label", "Search the site");
});

test("Escape closes search and focus returns to its button", async ({ page }) => {
  await page.goto("/docs");
  const button = page.getByRole("button", { name: /^Search/ });
  await button.focus();
  await page.keyboard.press("Enter");
  await expect(page.getByRole("combobox")).toBeFocused();
  await page.keyboard.press("Escape");
  await expect(button).toBeFocused();
});

test("the dark theme follows the system, can be chosen, and survives a reload", async ({ page }) => {
  const html = page.locator("html");
  await page.goto("/docs");
  await expect(html).toHaveAttribute("data-theme", "light");
  await page.emulateMedia({ colorScheme: "dark" });
  await expect(html).toHaveAttribute("data-theme", "dark");
  await page.emulateMedia({ colorScheme: "light" });
  await expect(html).toHaveAttribute("data-theme", "light");

  await page.getByRole("button", { name: "Dark theme" }).click();
  await expect(html).toHaveAttribute("data-theme", "dark");
  await page.reload();
  await expect(html).toHaveAttribute("data-theme", "dark");
  await expect(page.getByRole("button", { name: "Dark theme" })).toHaveAttribute("aria-pressed", "true");
});

test("the site's dark theme leaves the studio preview on its own canvas", async ({ page }) => {
  await page.emulateMedia({ colorScheme: "dark" });
  await page.goto("/components/tabs");
  await expect(page.locator("iframe[data-ready]")).toBeAttached();
  const canvas = page.frameLocator("iframe").locator('[data-canvas="light"]');
  await expect(canvas).toHaveCSS("background-color", "rgb(250, 250, 249)");
});

test("the skip link is first and leads to the content", async ({ page, browserName }) => {
  test.skip(browserName === "webkit", "Safari only tabs to links when told to");
  await page.goto("/docs");
  await page.keyboard.press("Tab");
  await expect(page.getByRole("link", { name: "Skip to content" })).toBeFocused();
  await page.keyboard.press("Enter");
  await expect(page.locator("#content")).toBeFocused();
});

test("navigation says where you are", async ({ page }) => {
  await page.goto("/docs/cli");
  await expect(page.getByRole("navigation", { name: "Main" }).getByRole("link", { name: "Docs" })).toHaveAttribute("aria-current", "true");
  const docs = page.getByRole("navigation", { name: "Documentation" });
  await expect(docs.getByRole("link", { name: "Command line" })).toHaveAttribute("aria-current", "page");
  await expect(docs.getByRole("link", { name: "Overview" })).not.toHaveAttribute("aria-current", /.+/);
});

test("the install command carries the settings and serves that component", async ({ page, request }) => {
  await page.goto("/components/gradient-button?label=Hi+%22there%22+%26+more");
  await expect(page.locator("iframe[data-ready]")).toBeAttached();
  await page.getByRole("group", { name: "Code view" }).getByRole("button", { name: "Install" }).click();
  const command = (await page.getByLabel("terminal source").textContent())!;
  expect(command).toMatch(/^npx shadcn@latest add "[^"]+"$/);
  const item = await (await request.get(command.match(/"(.+)"/)![1])).json();
  expect(item.files[0].content).toContain(String.raw`label: "Hi \"there\" & more"`);
});

test("an unknown address offers a way back", async ({ page }) => {
  await page.goto("/colors/nope");
  await expect(page.getByRole("heading", { level: 1 })).toHaveText("There's nothing at this address");
  await page.getByRole("main").getByRole("link", { name: /Colors/ }).click();
  await expect(page).toHaveURL(/\/colors$/);
});
