import { describe, expect, it } from "vitest";
import { gateFailures, isIncluded, isPublic, resolvePreviewMode, type Publishable } from "@/lib/content/publishing";

const now = new Date("2026-12-02T12:00:00Z");
const approved: Publishable = {
  status: "published",
  approvals: { author: new Date("2026-11-30"), financial: new Date("2026-11-29") },
  publishedAt: new Date("2026-12-01"),
};

describe("publishing gate", () => {
  it("publishes a fully approved entry", () => {
    expect(isPublic(approved, { requiresFinancialReview: true, now })).toBe(true);
  });

  it("never publishes drafts or entries in review", () => {
    for (const status of ["draft", "editorial-review", "financial-review", "author-approval"] as const) {
      expect(isPublic({ ...approved, status }, { requiresFinancialReview: true, now })).toBe(false);
    }
  });

  it("requires author approval", () => {
    expect(gateFailures({ ...approved, approvals: { financial: new Date() } }, { requiresFinancialReview: true, now })).toContain(
      "missing-author-approval",
    );
  });

  it("requires financial review only where the content type needs it", () => {
    const noFinancial = { ...approved, approvals: { author: new Date("2026-11-30") } };
    expect(isPublic(noFinancial, { requiresFinancialReview: true, now })).toBe(false);
    expect(isPublic(noFinancial, { requiresFinancialReview: false, now })).toBe(true);
  });

  it("holds scheduled entries until their publish date", () => {
    const scheduled = { ...approved, publishedAt: new Date("2026-12-10") };
    expect(gateFailures(scheduled, { requiresFinancialReview: true, now })).toEqual(["scheduled"]);
  });

  it("includes drafts only in preview, and archived entries never", () => {
    const draft: Publishable = { status: "draft", approvals: {} };
    expect(isIncluded(draft, { requiresFinancialReview: true, now, preview: false })).toBe(false);
    expect(isIncluded(draft, { requiresFinancialReview: true, now, preview: true })).toBe(true);
    expect(isIncluded({ ...approved, status: "archived" }, { requiresFinancialReview: true, now, preview: true })).toBe(false);
  });
});

describe("preview mode", () => {
  it("is off by default", () => {
    expect(resolvePreviewMode({})).toBe(false);
  });

  it("is on for preview branches when requested", () => {
    expect(resolvePreviewMode({ ROO_PREVIEW: "true", CF_PAGES_BRANCH: "draft/introduction" })).toBe(true);
  });

  it("refuses to build drafts on the production branch", () => {
    expect(() => resolvePreviewMode({ ROO_PREVIEW: "true", CF_PAGES_BRANCH: "main" })).toThrow(/production/);
  });
});
