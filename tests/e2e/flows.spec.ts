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

test("Simulator: levers flow to ROO and a shared link restores the scenario", async ({ page }) => {
  await page.goto("/tools/financial-simulator?p=hospitality&l=askingRateChange:5");
  const results = page.getByRole("region", { name: "Scenario results" });
  await expect(page.getByRole("button", { name: "Hotel" })).toHaveAttribute("aria-pressed", "true");
  await expect(page.getByLabel("Asking rate", { exact: true })).toHaveValue("5");
  await expect(results).toContainText("6.29% → to  7.18%");
  await page.getByRole("button", { name: "Clear levers" }).click();
  await expect(page.getByText("Move a lever to see its effect on NOI.")).toBeVisible();
  await page.getByRole("tab", { name: "Balance sheet" }).click();
  await expect(page.getByRole("tabpanel")).toContainText("Total liabilities and equity");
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
