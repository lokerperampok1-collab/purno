import { expect, test } from "@playwright/test";

test("homepage renders key storefront sections", async ({ page }) => {
  test.setTimeout(90000);

  await page.goto("/", { waitUntil: "domcontentloaded" });

  await expect(page.getByRole("link", { name: /scarves/i }).first()).toBeVisible();
  await expect(page.getByRole("img", { name: /buttonscarves campaign/i })).toBeVisible();
  await page.getByRole("heading", { name: /collections to discover/i }).scrollIntoViewIfNeeded();
  await expect(page.getByRole("heading", { name: /collections to discover/i })).toBeVisible();
});

test("shop page shows catalog products", async ({ page }) => {
  test.setTimeout(90000);

  await page.goto("/shop", { waitUntil: "domcontentloaded" });

  await expect(page.getByRole("heading", { name: /all products/i })).toBeVisible();
  await expect(page.locator("article").first()).toBeVisible();
});
