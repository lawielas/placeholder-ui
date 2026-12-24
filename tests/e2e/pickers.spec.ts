import AxeBuilder from "@axe-core/playwright";
import { expect, test, type Page } from "@playwright/test";

// Real layout, scrolling and files: what jsdom can't check. The previews run on their own page.
async function open(page: Page, slug: string, query = "") {
  await page.goto(`/components/${slug}${query}`);
  await expect(page.locator("iframe[data-ready]")).toBeAttached();
  return page.frameLocator("iframe");
}

async function expectAccessible(page: Page) {
  const { violations } = await new AxeBuilder({ page }).include("iframe").withTags(["wcag2a", "wcag2aa", "wcag21a", "wcag21aa"]).analyze();
  expect(violations.map((violation) => [violation.id, violation.nodes.map((node) => node.target.join(" "))])).toEqual([]);
}

test("combobox: the open list is accessible and the keyboard picks from it", async ({ page }) => {
  const frame = await open(page, "combobox");
  const field = frame.getByRole("combobox");
  await field.click();
  await expect(frame.getByRole("option")).toHaveCount(6);
  await expectAccessible(page);
  await field.press("End");
  await field.pressSequentially("lena");
  await field.press("Enter");
  await expect(field).toHaveValue("Lena Vogel");
  await expect(frame.getByRole("listbox")).toBeHidden();
});

test("date picker: the open calendar is accessible and picks a day", async ({ page }) => {
  const frame = await open(page, "date-picker");
  await frame.getByRole("button", { name: /^Start date/ }).click();
  await expect(frame.getByRole("grid")).toBeVisible();
  await expectAccessible(page);
  await page.keyboard.press("PageDown");
  await page.keyboard.press("Enter");
  await expect(frame.getByRole("dialog")).toBeHidden();
  await expect(frame.getByRole("button", { name: /^Start date/ })).not.toContainText("Choose a date");
  await expect(frame.getByRole("button", { name: /^Start date/ })).toBeFocused();
});

test("carousel: buttons scroll it, and it knows where it is", async ({ page }) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  const frame = await open(page, "carousel");
  await frame.getByRole("button", { name: "Next slide" }).click();
  await expect(frame.getByRole("status")).toHaveText("Slide 2 of 5");
  await frame.getByRole("button", { name: "Go to slide 5" }).click();
  await expect(frame.getByRole("status")).toHaveText("Slide 5 of 5");
  await expect(frame.getByRole("listitem", { name: "5 of 5" })).toBeInViewport({ ratio: 0.9 });
  await expect(frame.getByRole("button", { name: "Next slide" })).toHaveAttribute("aria-disabled", "true");
});

test("file dropzone: the real input holds the files that passed", async ({ page }) => {
  const frame = await open(page, "file-dropzone");
  const input = frame.locator('input[type="file"]');
  await input.setInputFiles([
    { name: "a.pdf", mimeType: "application/pdf", buffer: Buffer.from("a") },
    { name: "b.exe", mimeType: "application/octet-stream", buffer: Buffer.from("b") },
  ]);
  // By text: Next.js keeps an alert region of its own on the page.
  await expect(frame.getByText("b.exe isn't an accepted type.")).toBeVisible();
  await expectAccessible(page);
  const names = () => input.evaluate((element: HTMLInputElement) => Array.from(element.files!, (file) => file.name));
  expect(await names()).toEqual(["a.pdf"]);
  // Choosing more adds to the list instead of replacing it.
  await input.setInputFiles([{ name: "c.png", mimeType: "image/png", buffer: Buffer.from("c") }]);
  expect(await names()).toEqual(["a.pdf", "c.png"]);
  await frame.getByRole("button", { name: "Remove a.pdf" }).click();
  expect(await names()).toEqual(["c.png"]);
});

test("auto-growing textarea: grows with the text, then scrolls", async ({ page }) => {
  const frame = await open(page, "auto-textarea");
  const field = frame.getByRole("textbox");
  const height = () => field.evaluate((element) => element.getBoundingClientRect().height);
  const before = await height();
  await field.fill("line\n".repeat(5));
  const grown = await height();
  expect(grown).toBeGreaterThan(before + 40);
  expect(await field.evaluate((element) => element.scrollHeight - element.clientHeight)).toBeLessThanOrEqual(1);
  await field.fill("line\n".repeat(30));
  expect(await height()).toBeLessThanOrEqual(8 * 24 + 22);
});

test("pagination: narrow spaces get the short version", async ({ page }) => {
  const frame = await open(page, "pagination");
  await page.getByRole("button", { name: "Mobile 375" }).click();
  await expect(frame.getByRole("listitem").getByText("1 of 24")).toBeVisible();
  await expect(frame.getByRole("button", { name: "Page 2" })).toBeHidden();
  await frame.getByRole("button", { name: "Next" }).click();
  await expect(frame.getByRole("listitem").getByText("2 of 24")).toBeVisible();
});
