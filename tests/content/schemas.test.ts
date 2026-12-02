import { describe, expect, it } from "vitest";
import { z } from "astro/zod";
import { makeSchemas } from "@/lib/content/schemas";

const s = makeSchemas((collection) => z.string().transform((id) => ({ id, collection })));

const chapter = {
  title: "The Occupiable Unit",
  description: "A universal model of monetizable capacity.",
  authors: ["amit-rathore"],
};

describe("content schemas", () => {
  it("accepts a minimal draft with defaults", () => {
    const parsed = s.book.parse(chapter);
    expect(parsed.status).toBe("draft");
    expect(parsed.edition).toBe("0.1");
    expect(parsed.relatedMetrics).toEqual([]);
  });

  it("rejects a published chapter without approvals or a publish date", () => {
    const result = s.book.safeParse({ ...chapter, status: "published" });
    expect(result.success).toBe(false);
    const messages = result.error!.issues.map((i) => i.message).join(" ");
    expect(messages).toMatch(/Author approval/);
    expect(messages).toMatch(/Financial review/);
    expect(messages).toMatch(/publishedAt/);
  });

  it("accepts a published chapter with full approvals", () => {
    const result = s.book.safeParse({
      ...chapter,
      status: "published",
      publishedAt: "2026-12-01",
      approvals: { editorial: "2026-11-28", financial: "2026-11-29", author: "2026-11-30" },
    });
    expect(result.success).toBe(true);
  });

  it("does not require financial review for glossary terms", () => {
    const result = s.glossary.safeParse({
      title: "Economic Occupancy",
      description: "Realized revenue as a share of potential revenue.",
      term: "Economic Occupancy",
      definition: "Realized occupancy revenue divided by potential revenue at the asking rate.",
      status: "published",
      publishedAt: "2026-12-01",
      approvals: { author: "2026-11-30" },
    });
    expect(result.success).toBe(true);
  });

  it("rejects unknown tool ids", () => {
    expect(s.book.safeParse({ ...chapter, relatedTools: ["not-a-tool"] }).success).toBe(false);
  });

  it("requires case studies to declare their evidence type", () => {
    const base = { title: "x", description: "x", industry: "multifamily" };
    expect(s.caseStudies.safeParse(base).success).toBe(false);
    expect(s.caseStudies.safeParse({ ...base, evidenceType: "hypothetical" }).success).toBe(true);
  });
});
