import { expect, test } from "@playwright/test";

/**
 * Performance budgets (brief §33). Reading pages should ship < 100 KB of
 * compressed JavaScript; tool pages may load their calculator island.
 */
const BUDGETS: [string, number][] = [
  ["/book/the-occupancy-equation", 100],
  ["/framework/return-on-occupancy", 100],
  ["/metrics/economic-occupancy", 100],
  ["/glossary/economic-occupancy", 100],
  ["/", 150],
  ["/tools/roo-calculator", 150],
  ["/tools/optimal-occupancy", 150],
  ["/tools/financial-simulator", 150],
];

for (const [path, budgetKb] of BUDGETS) {
  test(`JS budget ${budgetKb} KB: ${path}`, async ({ page }) => {
    let bytes = 0;
    page.on("response", async (res) => {
      if (res.request().resourceType() !== "script" || !res.url().includes("localhost")) return;
      const body = await res.body().catch(() => Buffer.alloc(0));
      // Approximate transfer size with gzip, since the preview server does not compress.
      const { gzipSync } = await import("node:zlib");
      bytes += gzipSync(body).length;
    });
    await page.goto(path, { waitUntil: "networkidle" });
    await page.mouse.wheel(0, 20000);
    await page.waitForTimeout(500);
    expect(Math.round(bytes / 1024), `compressed JS on ${path}`).toBeLessThanOrEqual(budgetKb);
  });
}

test("LCP under 2.5s on the homepage (lab)", async ({ page }) => {
  await page.goto("/", { waitUntil: "networkidle" });
  const lcp = await page.evaluate(
    () =>
      new Promise<number>((resolve) => {
        new PerformanceObserver((list) => {
          const entries = list.getEntries();
          resolve(entries[entries.length - 1]!.startTime);
        }).observe({ type: "largest-contentful-paint", buffered: true });
      }),
  );
  expect(lcp).toBeLessThan(2500);
});
