import AxeBuilder from "@axe-core/playwright";
import { expect, test, type Page } from "@playwright/test";

import { componentSources } from "../../src/registry/sources.generated";
import { COLORS } from "../../src/colors/colors";
import { PALETTES } from "../../src/colors/palettes";
import { docsPages } from "../../src/config/docs";
import { PAIRINGS } from "../../src/fonts/pairings";
import { TYPEFACE_INFO_IDS } from "../../src/fonts/typefaces";

const slugs = Object.keys(componentSources);

// axe results don't depend on the engine; one browser keeps the suite fast.
// Scan the settled page: with reduced motion, continuously animating
// components (blurred lights, marquees) stop, so axe is fast and repeatable.
// Motion itself is covered by keyboard-and-motion.spec.ts.
test.beforeEach(async ({ page }) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
});
test.describe.configure({ timeout: 60_000 });
test.skip(({ browserName }) => browserName !== "chromium", "axe runs in Chromium");

async function expectNoSeriousViolations(page: Page) {
  const { violations } = await new AxeBuilder({ page })
    .withTags(["wcag2a", "wcag2aa", "wcag21a", "wcag21aa"])
    .analyze();

  const serious = violations
    .filter((violation) => violation.impact === "serious" || violation.impact === "critical")
    .map((violation) => ({
      rule: violation.id,
      impact: violation.impact,
      help: violation.help,
      targets: violation.nodes.map((node) => node.target.join(" ")).slice(0, 5),
    }));

  expect(serious).toEqual([]);
}

const colorPages = [
  "/colors",
  "/colors/brands",
  "/colors/wizard",
  "/colors/playground",
  // Failing pairs and fix buttons on show.
  "/colors/playground?base=FFFFFF&support=F1F5F9&accent=FDE047&text=A8A29E",
  ...COLORS.map((color) => `/colors/${color.slug}`),
  ...PALETTES.map((palette) => `/colors/brands/${palette.slug}`),
  "/fonts",
  "/fonts/pairings",
  ...PAIRINGS.map((pairing) => `/fonts/pairings/${pairing.slug}`),
  ...TYPEFACE_INFO_IDS.map((id) => `/fonts/${id}`),
];

for (const path of ["/", "/components", ...docsPages.map((page) => page.href), "/nope", ...colorPages]) {
  test(`page ${path} has no serious accessibility violations`, async ({ page }) => {
    await page.goto(path);
    await expectNoSeriousViolations(page);
  });
}

// One page of each kind on the dark theme: they share the same color tokens.
for (const path of [
  "/",
  "/components",
  "/components/tabs",
  "/docs/cli",
  "/colors",
  "/colors/cobalt",
  "/colors/brands",
  "/colors/brands/gilded",
  "/colors/wizard",
  "/colors/playground?base=FFFFFF&support=F1F5F9&accent=FDE047&text=A8A29E",
  "/fonts",
  "/fonts/inter",
  "/fonts/pairings",
  "/fonts/pairings/quiet-product",
  "/nope",
]) {
  test(`page ${path} has no serious accessibility violations in the dark theme`, async ({ page }) => {
    await page.emulateMedia({ reducedMotion: "reduce", colorScheme: "dark" });
    await page.goto(path);
    await expect(page.locator("html")).toHaveAttribute("data-theme", "dark");
    // Gallery previews shrink to fit once the page is live. Before that, axe
    // counts the part their card clips away as covering what's below it.
    await page.waitForLoadState("networkidle");
    await expectNoSeriousViolations(page);
  });
}

test("the open site search has no serious accessibility violations", async ({ page }) => {
  await page.goto("/docs");
  await page.getByRole("button", { name: /^Search/ }).click();
  await page.getByRole("combobox").fill("calm");
  await expect(page.getByRole("option").first()).toBeVisible();
  await expectNoSeriousViolations(page);
});

for (const slug of slugs) {
  test(`studio for ${slug} has no serious accessibility violations`, async ({ page }) => {
    await page.goto(`/components/${slug}`);
    // Wait for the live preview so axe also scans inside the iframe.
    await expect(page.locator("iframe[data-ready]")).toBeAttached();
    await expectNoSeriousViolations(page);
  });

  for (const canvas of ["light", "dark"] as const) {
    test(`preview of ${slug} on ${canvas} canvas has no serious violations`, async ({ page }) => {
      await page.goto(`/components/${slug}`);
      // Clicks before hydration are lost; wait until the studio is live.
      await expect(page.locator("iframe[data-ready]")).toBeAttached();
      if (canvas === "dark") {
        await page.getByRole("group", { name: "Canvas" }).getByRole("button", { name: "Dark" }).click();
      }
      const frame = page.frameLocator("iframe");
      await expect(frame.locator(`[data-canvas="${canvas}"]`)).toBeVisible();
      await expectNoSeriousViolations(page);
    });
  }
}
