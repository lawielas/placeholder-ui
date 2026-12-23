import { expect, test } from "@playwright/test";

test("the wizard narrows palettes and sets one as the brand kit", async ({
  page,
}) => {
  await page.goto("/colors/wizard");
  const status = page
    .getByRole("status")
    .filter({ hasText: "fit your answers" });
  const before = Number((await status.textContent())?.match(/\d+/)?.[0]);

  await page.getByLabel("Food and drink").check();
  const after = Number((await status.textContent())?.match(/\d+/)?.[0]);
  expect(after).toBeLessThan(before);

  await page.getByRole("button", { name: "Next" }).click();
  // Focus moves to the next question.
  await expect(
    page.getByRole("heading", { name: "Who is it for?" }),
  ).toBeFocused();
  await page.getByRole("button", { name: "Next" }).click();
  await page.getByLabel("Friendly").check();
  await page.getByRole("button", { name: "Next" }).click();
  await page.getByLabel("Balanced").check();
  await page.getByRole("button", { name: "Next" }).click();
  await page.getByRole("button", { name: "See my palettes" }).click();

  const first = page
    .getByRole("listitem")
    .filter({ has: page.getByRole("heading", { name: /Sunday Kitchen/ }) });
  await expect(first.getByText("It suits food and drink")).toBeVisible();
  await first.getByRole("button", { name: "Use as my brand kit" }).click();
  await expect(
    first.getByText("Sunday Kitchen is your brand kit now."),
  ).toBeVisible();

  // The gallery now uses it.
  await first.getByRole("link", { name: "See it on every component" }).click();
  await expect(
    page.getByRole("switch", { name: /brand kit/i }).first(),
  ).toBeChecked();
});

test("a color page copies its values", async ({
  page,
  context,
  browserName,
}) => {
  test.skip(
    browserName !== "chromium",
    "clipboard permissions are Chromium-only",
  );
  await context.grantPermissions(["clipboard-read", "clipboard-write"]);
  await page.goto("/colors/teal");
  await expect(
    page.getByRole("heading", { level: 1, name: "Teal" }),
  ).toBeVisible();
  await page.getByRole("button", { name: "Copy HEX" }).click();
  expect(await page.evaluate(() => navigator.clipboard.readText())).toBe(
    "#0F766E",
  );
});

test("colors filter by family and feeling", async ({ page }) => {
  await page.goto("/colors");
  await page
    .getByRole("group", { name: "Family" })
    .getByRole("button", { name: "Greens" })
    .click();
  await page
    .getByRole("group", { name: "Feeling" })
    .getByRole("button", { name: "Calm" })
    .click();
  await expect(page.getByText(/^\d+ of \d+ colors$/)).toBeVisible();
  await expect(
    page.getByRole("heading", { name: "Greens", level: 2 }),
  ).toBeVisible();
  await expect(
    page.getByRole("heading", { name: "Blues", level: 2 }),
  ).toHaveCount(0);
  await expect(page.getByRole("link", { name: /Sage/ })).toBeVisible();
});

test("the section dial moves to a section and focuses it", async ({
  page,
  viewport,
}) => {
  test.skip((viewport?.width ?? 0) < 1280, "the dial shows on wide screens");
  await page.goto("/colors/brands/sunday-kitchen");
  // The dial rolls once its script has loaded.
  await page.waitForLoadState("networkidle");
  const dial = page.getByRole("navigation", { name: "On this page" });
  // The drum rolls: each click brings the next rows to the front.
  await dial.getByRole("link", { name: "Fonts" }).click();
  await expect(dial.getByRole("link", { name: "Fonts" })).toHaveAttribute("aria-current", "location");
  await dial.getByRole("link", { name: "Live examples" }).click();
  await expect(
    dial.getByRole("link", { name: "Live examples" }),
  ).toHaveAttribute("aria-current", "location");
  await dial.getByRole("link", { name: "Color roles" }).click();
  await expect(
    page.getByRole("heading", { name: "Where each color goes" }),
  ).toBeFocused();
  await expect(
    page.getByRole("heading", { name: "Where each color goes" }),
  ).toBeInViewport();
  await expect(dial.getByRole("link", { name: "Color roles" })).toHaveAttribute(
    "aria-current",
    "location",
  );
  expect(page.url()).toContain("#roles");
});

test("the homepage palette picker switches palettes", async ({ page }) => {
  await page.goto("/");
  await page.waitForLoadState("networkidle");
  const picker = page.getByRole("group", { name: "Try a palette" });
  await expect(
    picker.getByRole("button", { name: "Sunday Kitchen" }),
  ).toHaveAttribute("aria-pressed", "true");
  await picker.getByRole("button", { name: "Espresso" }).click();
  await expect(
    picker.getByRole("button", { name: "Espresso" }),
  ).toHaveAttribute("aria-pressed", "true");
  await page
    .getByRole("link", { name: "See Espresso on real components" })
    .click();
  await expect(page).toHaveURL(/\/colors\/brands\/espresso$/);
});

test("a color page opens the playground with that color chosen", async ({
  page,
}) => {
  await page.goto("/colors/cobalt");
  await page.getByRole("link", { name: /^Customize/ }).click();
  await expect(page).toHaveURL(/\/colors\/playground/);
  await expect(page.getByRole("status").first()).toHaveText(
    "Cobalt is your accent. We matched the other colors to it.",
  );
  await expect(page.getByLabel("Accent color", { exact: true })).toHaveValue(
    "cobalt",
  );
  // The link keeps every pick, so it can be shared.
  await expect(page).toHaveURL(/accent=cobalt/);
  await expect(page).toHaveURL(/base=/);
  // The color page no longer sets the brand kit itself.
  await page.goto("/colors/cobalt");
  await expect(
    page.getByRole("button", { name: "Use as my brand kit" }),
  ).toHaveCount(0);
});

test("the playground flags failing pairs and fixes them", async ({ page }) => {
  await page.goto(
    "/colors/playground?base=FFFFFF&support=F1F5F9&accent=FDE047&text=A8A29E",
  );
  const textCheck = page
    .getByRole("listitem")
    .filter({ has: page.getByRole("heading", { name: "Text on base" }) });
  await expect(textCheck.getByText("Fails", { exact: true })).toBeVisible();
  await textCheck.getByRole("button", { name: /^Darken text to/ }).click();
  await expect(textCheck.getByText("Passes", { exact: true })).toBeVisible();

  await page.getByRole("button", { name: "Fix everything that fails" }).click();
  await expect(
    page.getByText("Every required check passes WCAG AA."),
  ).toBeVisible();

  // A match fills a role, and the colors become the brand kit.
  const match = page
    .getByRole("list", { name: "Matches for base" })
    .getByRole("button")
    .first();
  const name = (await match.textContent())!.match(/^Use (.+?) as/)![1];
  await match.click();
  await expect(page.getByRole("status").first()).toHaveText(
    `Base is now ${name}.`,
  );
  await page.getByRole("button", { name: "Use as my brand kit" }).click();
  await expect(
    page.getByText("Your palette is your brand kit now."),
  ).toBeVisible();
});

test("a hex typed into the playground is used", async ({ page }) => {
  await page.goto("/colors/playground?palette=trusted-ledger");
  const hex = page.getByLabel("Accent hex", { exact: true });
  await hex.fill("#0F766E");
  await expect(page.getByLabel("Accent color", { exact: true })).toHaveValue(
    "teal",
  );
  await expect(page).toHaveURL(/accent=teal/);
});
