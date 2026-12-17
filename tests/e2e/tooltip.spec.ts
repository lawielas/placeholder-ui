import { expect, test } from "@playwright/test";

// WCAG 1.4.13: shows on hover and focus, hoverable, dismissible with Escape.
test("the tooltip shows on focus and hover, stays when hovered, and Escape hides it", async ({ page }) => {
  await page.goto("/preview/tooltip");
  const button = page.getByRole("button", { name: "Hover or focus me" });
  const tip = page.getByRole("tooltip");
  await expect(button).toBeVisible();
  await expect(tip).toBeHidden();

  // Focus directly: Safari's Tab skips buttons unless a macOS setting is on.
  await button.focus();
  await expect(button).toBeFocused();
  await expect(tip).toBeVisible();
  await page.keyboard.press("Escape");
  await expect(tip).toBeHidden();
  await expect(button).toBeFocused();

  await button.blur();
  await button.hover();
  await expect(tip).toBeVisible();
  await tip.hover();
  await page.waitForTimeout(300);
  await expect(tip).toBeVisible();

  await page.mouse.move(5, 5);
  await expect(tip).toBeHidden();
});
