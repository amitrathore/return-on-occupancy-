import { expect, test } from "@playwright/test";

test("ROO explorer: Buy occupancy lowers ROO", async ({ page }) => {
  await page.goto("/");
  const button = page.getByRole("button", { name: "Buy occupancy" });
  await button.scrollIntoViewIfNeeded();
  // The explorer hydrates when visible; retry the click until it responds.
  await expect(async () => {
    await button.click();
    await expect(page.locator("[aria-live=polite]").first()).toContainText("5.83%", { timeout: 1000 });
  }).toPass({ timeout: 15_000 });
});

test("ROO calculator reproduces the methodology baseline", async ({ page }) => {
  await page.goto("/tools/roo-calculator");
  await expect(page.locator("[aria-live=polite]").first()).toContainText("6.00%");
});

test("Optimal occupancy finds the $135 price", async ({ page }) => {
  await page.goto("/tools/optimal-occupancy");
  await expect(page.locator("[aria-live=polite]").first()).toContainText("$135");
});

test("Search finds NOI in the metrics library", async ({ page }) => {
  await page.goto("/search?q=NOI");
  await expect(page.locator("#search-results")).toContainText("Net Operating Income");
});

test("Chapter reader: next link and reading progress", async ({ page }) => {
  await page.goto("/book/introduction");
  await expect(page.locator("a[rel=next]")).toBeVisible();
  await page.mouse.wheel(0, 3000);
  await expect.poll(async () => page.locator("#reading-progress").evaluate((el) => parseFloat(getComputedStyle(el).width))).toBeGreaterThan(0);
});

test("Mobile menu opens and closes with Escape", async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto("/");
  const toggle = page.getByRole("button", { name: "Menu" });
  await toggle.click();
  await expect(page.locator("#mobile-nav")).toBeVisible();
  await page.keyboard.press("Escape");
  await expect(page.locator("#mobile-nav")).toBeHidden();
});

test("Maturity assessment: complete all steps and see priorities", async ({ page }) => {
  await page.goto("/tools/assessment");
  for (let step = 0; step < 9; step++) {
    const groups = page.locator("fieldset");
    await expect(groups).toHaveCount(2);
    // Choose level 2 for the first question and level 3 for the second.
    await groups.nth(0).locator("input[type=radio]").nth(1).check();
    await groups.nth(1).locator("input[type=radio]").nth(2).check();
    await page.getByRole("button", { name: step < 8 ? "Next" : "See my results" }).click();
  }
  await expect(page.getByText("Overall maturity")).toBeVisible();
  await expect(page.locator("[aria-live=polite]").first()).toContainText("Connected"); // mean 2.5
  await expect(page.getByText("Your three priorities")).toBeVisible();
});
