import { expect, test } from "@playwright/test";
import { PAGES, stubThirdParty } from "./pages";

// No horizontal overflow, no console errors, one h1, and the page title is set.
for (const path of PAGES) {
  test(`layout: ${path}`, async ({ page }) => {
    const errors: string[] = [];
    page.on("pageerror", (e) => errors.push(e.message));
    page.on("console", (m) => {
      if (m.type() === "error" && !m.text().includes("challenges.cloudflare.com")) errors.push(m.text());
    });
    await stubThirdParty(page);
    await page.goto(path, { waitUntil: "networkidle" });
    const overflow = await page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth);
    expect(overflow, "horizontal overflow (px)").toBeLessThanOrEqual(0);
    await expect(page.locator("h1")).toHaveCount(1);
    expect(await page.title()).toContain("Return on Occupancy");
    expect(errors).toEqual([]);
  });
}
