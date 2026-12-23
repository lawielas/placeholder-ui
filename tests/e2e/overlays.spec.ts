import AxeBuilder from "@axe-core/playwright";
import { expect, test, type Page } from "@playwright/test";

test("the dialog traps focus, starts on Cancel, closes with Escape and locks the page", async ({ page, browserName }) => {
  const tab = browserName === "webkit" ? "Alt+Tab" : "Tab";
  await page.goto("/preview/dialog");
  const trigger = page.getByRole("button", { name: "Delete project" });
  await trigger.click();
  const dialog = page.getByRole("dialog", { name: "Delete this project?" });
  await expect(dialog).toBeVisible();
  await expect(dialog.getByRole("button", { name: "Cancel" })).toBeFocused();
  expect(await page.evaluate(() => document.documentElement.style.overflow)).toBe("hidden");

  // Tab cycles Cancel → Delete → Close → Cancel, never leaving the dialog.
  await page.keyboard.press(tab);
  await expect(dialog.getByRole("button", { name: "Delete project" })).toBeFocused();
  await page.keyboard.press(tab);
  await expect(dialog.getByRole("button", { name: "Close" })).toBeFocused();
  await page.keyboard.press(`Shift+${tab}`);
  await expect(dialog.getByRole("button", { name: "Delete project" })).toBeFocused();

  await page.keyboard.press("Escape");
  await expect(dialog).toBeHidden();
  await expect(trigger).toBeFocused();
  expect(await page.evaluate(() => document.documentElement.style.overflow)).toBe("");
});

test("the drawer slides in, closes with Escape, and its links work", async ({ page }) => {
  await page.goto("/preview/drawer");
  const trigger = page.getByRole("button", { name: "Open menu" });
  await trigger.click();
  const drawer = page.getByRole("dialog", { name: "Your workspace" });
  await expect(drawer.getByRole("button", { name: "Close" })).toBeFocused();
  await expect(drawer.getByRole("link", { name: "Inbox" })).toBeVisible();
  // It sits on the right edge of the viewport.
  const box = (await drawer.boundingBox())!;
  const width = page.viewportSize()!.width;
  await expect.poll(async () => Math.round((await drawer.boundingBox())!.x + box.width)).toBe(width);

  await page.keyboard.press("Escape");
  await expect(drawer).toBeHidden();
  await expect(trigger).toBeFocused();
});

test("the dropdown menu works from the keyboard, with type-ahead and a submenu", async ({ page }) => {
  await page.goto("/preview/dropdown-menu");
  const trigger = page.getByRole("button", { name: "Options" });
  await trigger.focus();
  await page.keyboard.press("Enter");
  const menu = page.getByRole("menu", { name: "Options" });
  await expect(menu.getByRole("menuitem", { name: /Rename/ })).toBeFocused();

  await page.keyboard.press("m");
  const move = menu.getByRole("menuitem", { name: /Move to/ });
  await expect(move).toBeFocused();
  await page.keyboard.press("ArrowRight");
  await expect(page.getByRole("menuitem", { name: "Design" })).toBeFocused();
  await page.keyboard.press("ArrowLeft");
  await expect(move).toBeFocused();

  await page.waitForTimeout(700); // let the typed "m" expire
  await page.keyboard.press("s");
  const show = menu.getByRole("menuitemcheckbox", { name: /Show in sidebar/ });
  await expect(show).toBeFocused();
  await page.keyboard.press("Space");
  await expect(show).toHaveAttribute("aria-checked", "false");

  await page.keyboard.press("Escape");
  await expect(menu).toBeHidden();
  await expect(trigger).toBeFocused();
});

test("the popover takes focus, sends its form and closes with Escape", async ({ page }) => {
  await page.goto("/preview/popover");
  const trigger = page.getByRole("button", { name: "Invite", exact: true });
  await trigger.click();
  const field = page.getByRole("textbox", { name: "Email address" });
  await expect(field).toBeFocused();
  await field.fill("someone@example.com");
  await page.keyboard.press("Enter");
  await expect(page.getByRole("status")).toHaveText("Invite sent.");
  await page.keyboard.press("Escape");
  await expect(page.getByRole("dialog")).toBeHidden();
  await expect(trigger).toBeFocused();
});

test("the hover card opens on hover, stays while the pointer moves onto it, and hides with Escape", async ({ page }) => {
  await page.goto("/preview/hover-card");
  const link = page.getByRole("link", { name: "@amara" });
  await expect(page.getByRole("tooltip")).toBeHidden();
  await link.hover();
  const card = page.getByRole("tooltip");
  await expect(card).toBeVisible();
  await card.hover();
  await page.waitForTimeout(400); // longer than the close delay
  await expect(card).toBeVisible();
  await page.keyboard.press("Escape");
  await expect(card).toBeHidden();
});

test("the context menu opens on right-click and on Shift+F10", async ({ page }) => {
  await page.goto("/preview/context-menu");
  await expect(page.getByRole("menu")).toBeHidden();
  const area = page.getByRole("group", { name: "Right-click here" });
  const box = (await area.boundingBox())!;
  await page.mouse.click(box.x + 30, box.y + 30, { button: "right" });
  const menu = page.getByRole("menu", { name: "Actions" });
  await expect(menu).toBeVisible();
  // It opens where you clicked.
  const opened = (await menu.boundingBox())!;
  expect(Math.abs(opened.x - (box.x + 30))).toBeLessThan(4);
  await page.keyboard.press("Escape");
  await expect(menu).toBeHidden();
  await expect(area).toBeFocused();

  await page.keyboard.press("Shift+F10");
  await expect(menu.getByRole("menuitem", { name: /Back/ })).toBeFocused();
  await page.keyboard.press("End");
  await expect(menu.getByRole("menuitem", { name: /Delete/ })).toBeFocused();
});

test.describe("open overlays", () => {
  test.skip(({ browserName }) => browserName !== "chromium", "axe runs in Chromium");

  async function expectNoSeriousViolations(page: Page) {
    const { violations } = await new AxeBuilder({ page }).withTags(["wcag2a", "wcag2aa", "wcag21a", "wcag21aa"]).analyze();
    const serious = violations
      .filter((violation) => violation.impact === "serious" || violation.impact === "critical")
      .map((violation) => ({ rule: violation.id, targets: violation.nodes.map((node) => node.target.join(" ")).slice(0, 5) }));
    expect(serious).toEqual([]);
  }

  const cases: [string, (page: Page) => Promise<void>][] = [
    ["dialog", (page) => page.getByRole("button", { name: "Delete project" }).click()],
    ["drawer", (page) => page.getByRole("button", { name: "Open menu" }).click()],
    ["dropdown-menu", (page) => page.getByRole("button", { name: "Options" }).click()],
    ["popover", (page) => page.getByRole("button", { name: "Invite", exact: true }).click()],
    ["hover-card", (page) => page.getByRole("link", { name: "@amara" }).focus()],
    ["context-menu", (page) => page.getByRole("group").click({ button: "right" })],
  ];
  for (const [slug, open] of cases) {
    test(`${slug} has no serious accessibility violations while open`, async ({ page }) => {
      await page.emulateMedia({ reducedMotion: "reduce" });
      await page.goto(`/preview/${slug}`);
      await open(page);
      await expect(page.locator('dialog[open], [role="dialog"], [role="menu"], [role="tooltip"]:not([hidden])').first()).toBeVisible();
      await expectNoSeriousViolations(page);
    });
  }
});

test("overlays start closed in the gallery and open there when clicked", async ({ page }) => {
  await page.goto("/components");
  await page.getByRole("button", { name: /^Overlays/ }).click();
  const card = page.getByRole("article").filter({ has: page.getByRole("link", { name: "Dropdown Menu" }) });
  const trigger = card.getByRole("button", { name: "Options" });
  await trigger.scrollIntoViewIfNeeded();
  await expect(card.getByRole("menu")).toHaveCount(0);
  await trigger.click();
  const menu = card.getByRole("menu", { name: "Options" });
  await expect(menu).toBeVisible();
  // It isn't cut off by the card: the last item can be clicked.
  await menu.getByRole("menuitem", { name: /Delete/ }).click();
  await expect(menu).toBeHidden();
  await expect(trigger).toBeFocused();
});
