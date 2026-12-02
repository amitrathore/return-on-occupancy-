import type { Page } from "@playwright/test";

/** Representative pages covering every template. */
export const PAGES = [
  "/",
  "/book",
  "/book/the-occupancy-equation",
  "/book/the-occupancy-outcome-machine",
  "/book/financial-formulas-and-methodology",
  "/book/hospitality",
  "/framework",
  "/framework/return-on-occupancy",
  "/metrics",
  "/metrics/economic-occupancy",
  "/economy",
  "/industries",
  "/industries/hospitality",
  "/tools",
  "/tools/roo-calculator",
  "/tools/optimal-occupancy",
  "/tools/assessment",
  "/tools/financial-simulator",
  "/insights",
  "/insights/every-vacant-unit-has-a-clock",
  "/glossary",
  "/glossary/economic-occupancy",
  "/author",
  "/about",
  "/contact",
  "/media",
  "/search",
  "/changelog",
  "/resources",
];

/** Serve an empty Turnstile script so tests do not depend on Cloudflare's network. */
export async function stubThirdParty(page: Page) {
  await page.route("https://challenges.cloudflare.com/**", (route) =>
    route.fulfill({ status: 200, contentType: "text/javascript", body: "window.turnstile={render(){return 'stub'},reset(){},remove(){}};" }),
  );
}
