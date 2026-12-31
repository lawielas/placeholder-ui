import AxeBuilder from "@axe-core/playwright";
import { expect, test, type Page } from "@playwright/test";

// Dragging, real layout and what's inside open popups: what jsdom can't check.
async function open(page: Page, slug: string) {
  await page.goto(`/components/${slug}`);
  await expect(page.locator("iframe[data-ready]")).toBeAttached();
  return page.frameLocator("iframe");
}

async function expectAccessible(page: Page) {
  const { violations } = await new AxeBuilder({ page }).include("iframe").withTags(["wcag2a", "wcag2aa", "wcag21a", "wcag21aa"]).analyze();
  expect(violations.map((violation) => [violation.id, violation.nodes.map((node) => node.target.join(" "))])).toEqual([]);
}

test("multi-select: the open list is accessible and picks more than one", async ({ page }) => {
  const frame = await open(page, "multi-select");
  const field = frame.getByRole("combobox");
  await field.click();
  await expectAccessible(page);
  const before = await frame.locator('[role="option"][aria-selected="true"]').count();
  const free = frame.locator('[role="option"][aria-selected="false"]');
  await free.first().click();
  await free.first().click();
  await expect(frame.locator('[role="option"][aria-selected="true"]')).toHaveCount(before + 2);
  await field.press("Escape");
  await expect(frame.getByRole("listbox")).toBeHidden();
});

test("date range picker: the open calendar is accessible", async ({ page }) => {
  const frame = await open(page, "date-range-picker");
  await frame.getByRole("button").first().click();
  await expect(frame.getByRole("grid").first()).toBeVisible();
  await expectAccessible(page);
  await page.keyboard.press("Escape");
  await expect(frame.getByRole("grid")).toHaveCount(0);
});

test("kanban board: a card can be dragged to another column", async ({ page }) => {
  const frame = await open(page, "kanban-board");
  const doing = frame.getByRole("list", { name: /^Doing/ });
  await expect(doing.getByRole("listitem")).toHaveCount(2);
  // By hand: dragTo may scroll halfway, which drops the card.
  const card = frame.getByText("Check contrast in dark mode");
  await card.scrollIntoViewIfNeeded();
  const from = (await card.boundingBox())!;
  const to = (await doing.getByRole("listitem").first().boundingBox())!;
  await page.mouse.move(from.x + 10, from.y + from.height / 2);
  await page.mouse.down();
  await page.mouse.move(to.x + 30, to.y + to.height / 2, { steps: 10 });
  // WebKit can skip the last move before a stop; like a hand settling, move a little more.
  await page.mouse.move(to.x + 32, to.y + to.height / 2 + 1, { steps: 2 });
  await page.mouse.up();
  await expect(doing.getByRole("listitem")).toHaveCount(3);
  await expect(doing.getByRole("listitem").first()).toContainText("Check contrast in dark mode");
  await expect(frame.getByRole("status")).toHaveText("Check contrast in dark mode: Doing, 1 of 3");
});

test("tree view: arrow keys open folders and typing finds a file", async ({ page }) => {
  const frame = await open(page, "tree-view");
  const src = frame.getByRole("treeitem", { name: "src", exact: true });
  await src.focus();
  await page.keyboard.press("ArrowLeft");
  await expect(src).toHaveAttribute("aria-expanded", "false");
  await page.keyboard.press("ArrowRight");
  await page.keyboard.press("ArrowRight");
  await expect(frame.getByRole("treeitem", { name: "app", exact: true })).toBeFocused();
  await page.keyboard.type("read");
  await expect(frame.getByRole("treeitem", { name: "README.md" })).toBeFocused();
});

test("color picker: dragging in the square changes the color", async ({ page }) => {
  const frame = await open(page, "color-picker");
  const square = frame.getByRole("slider", { name: "Saturation and brightness" });
  const box = (await square.boundingBox())!;
  await page.mouse.move(box.x + box.width / 2, box.y + box.height / 2);
  await page.mouse.down();
  await page.mouse.move(box.x + box.width + 40, box.y - 40, { steps: 4 });
  await page.mouse.up();
  await expect(square).toHaveAttribute("aria-valuetext", "Saturation 100%, brightness 100%");
});

test("multi-step form: every step is accessible, and it can be sent", async ({ page }) => {
  const frame = await open(page, "multi-step-form");
  const next = frame.getByRole("button", { name: "Continue" });
  await next.click();
  await expect(frame.getByRole("textbox", { name: /Full name/ })).toBeFocused();
  await expectAccessible(page);
  await frame.getByRole("textbox", { name: /Full name/ }).fill("Ada Lovelace");
  await frame.getByRole("textbox", { name: /Email/ }).fill("ada@example.com");
  await next.click();
  await frame.getByLabel(/Preferred date/).fill("2026-04-01");
  await next.click();
  await next.click();
  await expect(frame.getByRole("heading", { name: "Check your answers" })).toBeFocused();
  await expect(frame.getByText("ada@example.com")).toBeVisible();
  await expectAccessible(page);
  await frame.getByRole("button", { name: "Send request" }).click();
  await expect(frame.getByRole("heading", { name: "Request sent" })).toBeFocused();
});

test("chat thread: follows new messages, unless you've scrolled up", async ({ page }) => {
  const frame = await open(page, "chat-thread");
  const log = frame.getByRole("log");
  const field = frame.getByRole("textbox");
  for (let index = 1; index <= 6; index++) {
    await field.fill(`Message ${index}`);
    await field.press("Enter");
  }
  await expect(frame.getByText("Message 6")).toBeInViewport();
  await log.evaluate((element) => element.scrollTo({ top: 0 }));
  await expect(frame.getByText("Message 6")).not.toBeInViewport();
});
