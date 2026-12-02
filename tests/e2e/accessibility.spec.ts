import AxeBuilder from "@axe-core/playwright";
import { expect, test } from "@playwright/test";
import { PAGES, stubThirdParty } from "./pages";

// WCAG 2.2 AA (brief §31). Third-party frames (Cloudflare Turnstile) are excluded.
for (const path of PAGES) {
  for (const theme of ["light", "dark"] as const) {
    test(`a11y ${theme}: ${path}`, async ({ page }) => {
      await page.addInitScript((t) => localStorage.setItem("roo:theme", t), theme);
      await stubThirdParty(page);
    await page.goto(path, { waitUntil: "networkidle" });
      // The axe package types against a newer Playwright; the runtime API is compatible.
      const results = await new AxeBuilder({ page } as unknown as ConstructorParameters<typeof AxeBuilder>[0])
        .withTags(["wcag2a", "wcag2aa", "wcag21a", "wcag21aa", "wcag22aa"])
        .exclude("iframe")
        .analyze();
      const summary = results.violations.map((v) => `${v.id} (${v.impact}): ${v.nodes.length} × ${v.nodes[0]?.target.join(" ")}`);
      expect(summary, summary.join("\n")).toEqual([]);
    });
  }
}
