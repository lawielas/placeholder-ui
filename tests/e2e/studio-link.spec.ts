import { expect, test } from "@playwright/test";

test("Open studio goes to the gallery, then continues the last component", async ({ page }) => {
  await page.goto("/");
  const header = page.getByRole("banner");
  const studio = header.getByRole("link", { name: "Open studio" });
  await expect(studio).toHaveAttribute("href", "/components");

  // Customize a component: the studio writes the change to the URL.
  await page.goto("/components/glass-card?heading=Hello+there");
  await expect(page).toHaveURL(/heading=Hello\+there/);

  await page.goto("/docs");
  const resume = header.getByRole("link", { name: "Continue: Glass Card" });
  await expect(resume).toHaveAttribute("href", "/components/glass-card?heading=Hello+there");
  await resume.click();
  await expect(page).toHaveURL(/\/components\/glass-card\?heading=Hello\+there$/);
});
