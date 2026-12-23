import { expect, test } from "@playwright/test";

test("tabs move with arrow keys, Home and End", async ({ page }) => {
  await page.goto("/preview/tabs");

  await page.keyboard.press("Tab");
  await expect(page.getByRole("tab", { name: "Overview" })).toBeFocused();

  await page.keyboard.press("ArrowRight");
  await expect(page.getByRole("tab", { name: "Features" })).toBeFocused();
  await expect(page.getByRole("tabpanel", { name: "Features" })).toBeVisible();

  await page.keyboard.press("End");
  await expect(page.getByRole("tab", { name: "FAQ" })).toHaveAttribute("aria-selected", "true");

  await page.keyboard.press("Home");
  await expect(page.getByRole("tab", { name: "Overview" })).toBeFocused();
});

test("the switch toggles with Space", async ({ page }) => {
  await page.goto("/preview/animated-switch");
  const toggle = page.getByRole("switch", { name: "Enable notifications" });

  await toggle.focus();
  await page.keyboard.press("Space");
  await expect(toggle).toHaveAttribute("aria-checked", "false");
});

test("the navbar menu closes with Escape and restores focus", async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 800 });
  await page.goto("/preview/navbar");

  await page.getByRole("button", { name: "Open menu" }).click();
  await expect(page.getByRole("navigation", { name: "Main mobile" })).toBeVisible();

  await page.keyboard.press("Escape");
  await expect(page.getByRole("button", { name: "Open menu" })).toBeFocused();
  await expect(page.getByRole("navigation", { name: "Main mobile" })).toBeHidden();
});

test("the alert dismiss button works from the keyboard", async ({ page }) => {
  await page.goto("/preview/alert");
  await page.getByRole("button", { name: "Dismiss" }).focus();
  await page.keyboard.press("Enter");
  await expect(page.getByRole("status")).toHaveCount(0);
});

for (const slug of [
  "shimmer-button",
  "gradient-text",
  "glass-card",
  "aurora-background",
  "glow-border-card",
  "marquee",
  "shiny-text",
  "grid-pattern",
  "mesh-gradient",
  "glass-orbs",
  "glass-tiles",
  "liquid-blobs",
  "light-rays",
  "ripple-rings",
  "bokeh-lights",
  "flowing-gradient",
]) {
  test(`${slug} animates normally but not with reduced motion`, async ({ page }) => {
    await page.goto(`/preview/${slug}`);
    await expect.poll(() => page.evaluate(() => document.getAnimations().length)).toBeGreaterThan(0);

    await page.emulateMedia({ reducedMotion: "reduce" });
    await page.reload();
    await page.waitForLoadState("networkidle");
    expect(await page.evaluate(() => document.getAnimations().length)).toBe(0);
  });
}

test("the marquee pause button stops the motion", async ({ page }) => {
  await page.goto("/preview/marquee");
  const playing = () =>
    page.evaluate(() => document.getAnimations().filter((animation) => animation.playState === "running").length);
  await expect.poll(playing).toBeGreaterThan(0);

  await page.getByRole("button", { name: "Pause scrolling text" }).click();
  await expect.poll(playing).toBe(0);

  await page.getByRole("button", { name: "Play scrolling text" }).click();
  await expect.poll(playing).toBeGreaterThan(0);
});

test("the starfield paints stars on its canvas", async ({ page }) => {
  await page.goto("/preview/starfield");
  const litPixels = () =>
    page.evaluate(() => {
      const canvas = document.querySelector("canvas")!;
      const { data } = canvas.getContext("2d")!.getImageData(0, 0, canvas.width, canvas.height);
      let lit = 0;
      for (let i = 3; i < data.length; i += 4) if (data[i] > 0) lit++;
      return lit;
    });
  await expect.poll(litPixels).toBeGreaterThan(100);
});

test("the particle network draws points and lines, and still draws with reduced motion", async ({ page }) => {
  const litPixels = () =>
    page.evaluate(() => {
      const canvas = document.querySelector("canvas")!;
      const { data } = canvas.getContext("2d")!.getImageData(0, 0, canvas.width, canvas.height);
      let lit = 0;
      for (let i = 3; i < data.length; i += 4) if (data[i] > 0) lit++;
      return lit;
    });
  await page.goto("/preview/particle-network");
  await expect.poll(litPixels).toBeGreaterThan(500);

  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.reload();
  await expect.poll(litPixels).toBeGreaterThan(500);
});

test("the mega menu works from the keyboard: Enter opens, Tab walks the panel, Escape closes", async ({ page, browserName }) => {
  // WebKit, like Safari, reaches links with Option+Tab.
  const tab = browserName === "webkit" ? "Alt+Tab" : "Tab";
  await page.setViewportSize({ width: 1280, height: 800 });
  await page.goto("/preview/mega-menu");
  const nav = page.getByRole("navigation", { name: "Main", exact: true });
  const product = nav.getByRole("button", { name: "Product" });

  await product.focus();
  await page.keyboard.press("Enter");
  await expect(product).toHaveAttribute("aria-expanded", "true");
  const panel = page.getByRole("region", { name: "Product" });
  await expect(panel).toBeVisible();

  await page.keyboard.press(tab);
  await expect(panel.getByRole("link", { name: "All of Product" })).toBeFocused();
  await page.keyboard.press(`Shift+${tab}`);
  await expect(product).toBeFocused();

  // Tabbing off the end of the panel moves on to the next item and closes it.
  await page.keyboard.press(tab);
  const links = await panel.getByRole("link").count();
  for (let i = 1; i < links; i++) await page.keyboard.press(tab);
  await expect(panel.getByRole("link", { name: "Roadmap" })).toBeFocused();
  await page.keyboard.press(tab);
  await expect(nav.getByRole("button", { name: "Solutions" })).toBeFocused();
  await expect(product).toHaveAttribute("aria-expanded", "false");

  await page.keyboard.press("Enter");
  await page.keyboard.press("Escape");
  await expect(nav.getByRole("button", { name: "Solutions" })).toHaveAttribute("aria-expanded", "false");
  await expect(nav.getByRole("button", { name: "Solutions" })).toBeFocused();
});

test("the sidebar folds to an icon rail with tooltips, and highlights the picked page", async ({ page }) => {
  await page.setViewportSize({ width: 1280, height: 800 });
  await page.goto("/preview/sidebar");
  const nav = page.getByRole("navigation", { name: "Main" });

  await nav.getByRole("link", { name: "Documents" }).click();
  await expect(nav.getByRole("link", { name: "Documents" })).toHaveAttribute("aria-current", "page");

  await page.getByRole("button", { name: "Collapse sidebar" }).click();
  const calendar = nav.getByRole("link", { name: "Calendar" });
  const tooltip = calendar.locator("[aria-hidden='true']", { hasText: "Calendar" });
  await expect(tooltip).toBeHidden();
  await calendar.hover();
  await expect(tooltip).toBeVisible();
  await page.getByRole("button", { name: "Expand sidebar" }).click();
  await expect(nav.getByRole("button", { name: "Workspace" })).toBeVisible();
});

test("star rating changes with the arrow keys", async ({ page }) => {
  await page.goto("/preview/star-rating");
  await page.getByRole("radio", { name: "4 stars" }).focus();

  await page.keyboard.press("ArrowRight");
  await expect(page.getByRole("radio", { name: "5 stars" })).toBeChecked();

  await page.keyboard.press("ArrowLeft");
  await page.keyboard.press("ArrowLeft");
  await expect(page.getByRole("radio", { name: "3 stars" })).toBeChecked();
});

test("segmented control changes with the arrow keys", async ({ page }) => {
  await page.goto("/preview/segmented-control");
  await page.getByRole("radio", { name: "Monthly" }).focus();

  await page.keyboard.press("ArrowRight");
  await expect(page.getByRole("radio", { name: "Yearly" })).toBeChecked();
});

test("OTP input advances while typing and completes", async ({ page }) => {
  await page.goto("/preview/otp-input");
  await page.getByRole("textbox", { name: "Digit 1 of 6" }).click();

  await page.keyboard.type("482913");

  const values = await page.getByRole("textbox").evaluateAll((inputs) =>
    inputs.map((input) => (input as HTMLInputElement).value).join(""),
  );
  expect(values).toBe("482913");
  await expect(page.getByText("Code complete")).toBeAttached();
});
