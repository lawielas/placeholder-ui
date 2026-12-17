import { expect, test } from "@playwright/test";

test("the command palette opens with the keyboard, runs a command and returns focus", async ({ page }) => {
  await page.goto("/preview/command-palette");
  const trigger = page.getByRole("button", { name: /Search/ });
  await expect(trigger).toBeVisible();

  await trigger.click();
  const dialog = page.getByRole("dialog", { name: "Command palette" });
  const input = dialog.getByRole("combobox", { name: "Search commands" });
  await expect(input).toBeFocused();

  await input.fill("glass");
  await expect(dialog.getByRole("option")).toHaveText(["Glass Card"]);
  await input.press("Enter");
  await expect(dialog).toBeHidden();
  await expect(page.getByText("Ran: Glass Card")).toBeVisible();
  await expect(trigger).toBeFocused();

  // Escape closes without running anything.
  await page.keyboard.press(process.platform === "darwin" ? "Meta+k" : "Control+k");
  await expect(input).toBeFocused();
  await page.keyboard.press("Escape");
  await expect(dialog).toBeHidden();
});

test("the range slider works from the keyboard", async ({ page }) => {
  await page.goto("/preview/range-slider");
  const low = page.getByRole("slider", { name: "Minimum price" });
  await low.focus();
  await page.keyboard.press("ArrowRight");
  await expect(low).toHaveAttribute("aria-valuetext", "$210");
  const high = page.getByRole("slider", { name: "Maximum price" });
  await high.focus();
  await page.keyboard.press("Home");
  await expect(high).toHaveAttribute("aria-valuetext", "$220");
});
