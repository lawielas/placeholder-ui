import { expect, test, type Page } from "@playwright/test";

import { registry } from "../../src/registry/index.generated";

async function openStudio(page: Page, slug: string) {
  await page.goto(`/components/${slug}`);
  await expect(page.locator("iframe[data-ready]")).toBeAttached();
  return page.frameLocator("iframe[data-ready]");
}

test("sample links don't replace the studio preview", async ({ page }) => {
  const frame = await openStudio(page, "site-footer");
  const link = frame.getByRole("link", { name: "Features", exact: true });
  await link.click();
  // Give a page change time to happen, then see that it didn't.
  await page.waitForTimeout(500);
  await expect(link).toBeVisible();
});

test("sample forms don't replace the studio preview", async ({ page }) => {
  const frame = await openStudio(page, "not-found-page");
  const search = frame.getByRole("searchbox");
  await search.fill("pricing");
  await search.press("Enter");
  await page.waitForTimeout(500);
  await expect(search).toHaveValue("pricing");
});

const LONG_WORD = "Donaudampfschifffahrtsgesellschaft";
const list = (count: number, word: string) => Array.from({ length: count }, (_, index) => `${word} ${index + 1}`);

/** Settings that used to run off a phone's screen. */
const FULL: [slug: string, name: string, values: Record<string, unknown>][] = [
  ["dashboard-overview", "two weeks of data", { chartData: list(14, "Day").map((label, index) => ({ label, value: 100 + index })) }],
  ["dashboard-overview", "a long chart title", { chartTitle: "Everything your growing team needs to plan and ship work" }],
  ["segmented-control", "six options", { options: list(6, "New option") }],
  ["stepper", "seven large steps", { steps: list(7, "Long step"), size: 52 }],
  ["dock", "eight large icons", { items: Array.from({ length: 8 }, () => registry.dock.defaults.items).flat().slice(0, 8), baseSize: 64 }],
  ["otp-input", "eight large boxes", { length: 8, boxSize: 64 }],
  ["animated-counter", "a ten-digit number", { value: 1_000_000_000 }],
  ["countdown", "large digits", { fontSize: 72 }],
  ["word-rotate", "large text", { fontSize: 96 }],
  ["translate-text", "large text", { fontSize: 96 }],
  ["blog-list", "a very long word", { title: LONG_WORD }],
  ["gradient-text", "a very long word", { text: LONG_WORD }],
  ["tooltip", "a tooltip on the right", { placement: "right" }],
];

for (const [slug, name, values] of FULL) {
  test(`${slug} fits a phone with ${name}`, async ({ page }) => {
    await page.setViewportSize({ width: 390, height: 844 });
    // Counting and rotating text settles at once.
    await page.emulateMedia({ reducedMotion: "reduce" });
    const { schema, defaults } = registry[slug];
    const parsed = schema.safeParse({ ...defaults, ...values });
    if (!parsed.success) throw new Error("These settings aren't valid");

    // Stand in for the studio: a same-origin page that embeds the preview.
    await page.goto("/llms.txt");
    const overflow = await page.evaluate(
      ([slug, config]) =>
        new Promise<number>((resolve, reject) => {
          const frame = document.createElement("iframe");
          frame.style.cssText = "position:fixed;inset:0;width:100%;height:100%;border:0";
          window.addEventListener("message", ({ data }) => {
            if (data.type === "pui:rejected") reject(new Error("The preview rejected the settings"));
            if (data.type !== "pui:ready") return;
            frame.contentWindow!.postMessage(
              { type: "pui:render", slug, config, canvas: "light", replay: 1, font: null, headingFont: null },
              location.origin,
            );
            setTimeout(() => {
              const root = frame.contentDocument!.documentElement;
              resolve(root.scrollWidth - root.clientWidth);
            }, 500);
          });
          frame.src = `/preview/${slug}`;
          document.body.append(frame);
        }),
      [slug, parsed.data] as const,
    );
    expect(overflow).toBeLessThanOrEqual(0);
  });
}
