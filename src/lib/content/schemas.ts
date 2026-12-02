/**
 * Content schemas (brief §24.2–§24.4).
 *
 * Schemas are built by `makeSchemas(ref)`, so they can be tested without the
 * Astro runtime: src/content.config.ts passes Astro's `reference()`, and tests
 * pass a plain string validator.
 */

import { z } from "astro/zod";
import { TOOL_IDS } from "@/data/tools";
import { GATE_MESSAGES, STATUSES, gateFailures, type Publishable } from "./publishing";

export type CollectionName =
  | "book"
  | "framework"
  | "metrics"
  | "industries"
  | "glossary"
  | "insights"
  | "research"
  | "caseStudies"
  | "resources"
  | "authors"
  | "references";

/** A resolved relation: the shape Astro's `reference()` produces. */
export interface EntryRef {
  id: string;
  collection: string;
}

/** Factory for a relation to another collection (Astro's `reference`). */
export type RefFactory = (collection: CollectionName) => z.ZodType<EntryRef>;

/** Content types whose publication requires a recorded financial review. */
export const REQUIRES_FINANCIAL_REVIEW: Record<string, boolean> = {
  book: true,
  framework: true,
  metrics: true,
  industries: true,
  glossary: false,
  insights: true,
  research: true,
  caseStudies: true,
  resources: true,
};

const date = z.coerce.date();

const approvals = z
  .object({
    editorial: date.optional(),
    financial: date.optional(),
    author: date.optional(),
  })
  .default({});

const revision = z.object({ date, summary: z.string().min(1) });

/** Every publishable content type shares these fields. */
function base(ref: RefFactory) {
  return {
    title: z.string().min(1),
    /** Used for meta description and listings. Keep under ~160 characters. */
    description: z.string().min(1).max(200),
    status: z.enum(STATUSES).default("draft"),
    approvals,
    publishedAt: date.optional(),
    updatedAt: date.optional(),
    revisions: z.array(revision).default([]),
    tags: z.array(z.string()).default([]),
    // Knowledge-graph relations (brief §25). Validated to exist at build time.
    relatedChapters: z.array(ref("book")).default([]),
    relatedFramework: z.array(ref("framework")).default([]),
    relatedMetrics: z.array(ref("metrics")).default([]),
    relatedIndustries: z.array(ref("industries")).default([]),
    relatedGlossary: z.array(ref("glossary")).default([]),
    relatedTools: z.array(z.enum(TOOL_IDS)).default([]),
    references: z.array(ref("references")).default([]),
  };
}

/** Published entries must satisfy the gate; drafts may be incomplete. */
function enforceGate(collection: string) {
  return (data: Publishable, ctx: z.RefinementCtx) => {
    if (data.status !== "published") return;
    const failures = gateFailures(data, {
      requiresFinancialReview: REQUIRES_FINANCIAL_REVIEW[collection] ?? true,
      now: new Date(8_640_000_000_000_000), // ignore scheduling here; scheduled entries are valid
    });
    for (const f of failures) ctx.addIssue({ code: "custom", message: GATE_MESSAGES[f], path: ["status"] });
  };
}

export function makeSchemas(ref: RefFactory) {
  const common = base(ref);

  const book = z
    .object({
      ...common,
      kind: z.enum(["chapter", "front", "back"]).default("chapter"),
      edition: z.string().regex(/^\d+\.\d+$/, "Edition must look like 0.1").default("0.1"),
      authors: z.array(ref("authors")).min(1),
    })
    .superRefine(enforceGate("book"));

  const framework = z
    .object({
      ...common,
      kind: z.enum(["dimension", "concept"]),
      /** Display order on /framework. */
      order: z.number().int().nonnegative(),
      /** One-sentence objective, e.g. "Acquire appropriate demand efficiently." */
      objective: z.string().min(1),
    })
    .superRefine(enforceGate("framework"));

  const metricInput = z.object({
    name: z.string().min(1),
    symbol: z.string().optional(),
    unit: z.string().min(1),
    description: z.string().min(1),
  });

  const metrics = z
    .object({
      ...common,
      name: z.string().min(1),
      abbreviation: z.string().optional(),
      /** Formula in KaTeX/LaTeX. */
      formula: z.string().min(1),
      /** Plain-text formula for screen readers, search and machine-readable exports. */
      formulaText: z.string().min(1),
      inputs: z.array(metricInput).min(1),
      unit: z.string().min(1),
      /** Methodology version the definition follows. */
      methodologyVersion: z.string().regex(/^\d+\.\d+\.\d+$/),
      layer: z.enum([
        "demand",
        "occupancy",
        "revenue",
        "retention",
        "profitability",
        "capital",
        "liquidity",
        "value",
      ]),
    })
    .superRefine(enforceGate("metrics"));

  const industries = z
    .object({
      ...common,
      name: z.string().min(1),
      capacityUnit: z.string().min(1),
      timeDimension: z.string().min(1),
      primaryLevers: z.array(z.string()).min(1),
      order: z.number().int().nonnegative(),
    })
    .superRefine(enforceGate("industries"));

  const glossary = z
    .object({
      ...common,
      term: z.string().min(1),
      aliases: z.array(z.string()).default([]),
      /** Standalone one- or two-sentence definition (brief §29). */
      definition: z.string().min(1),
    })
    .superRefine(enforceGate("glossary"));

  const insights = z
    .object({
      ...common,
      category: z.enum([
        "occupancy-economics",
        "financial-intelligence",
        "revenue-management",
        "demand-acquisition",
        "operating-profitability",
        "capital-productivity",
        "asset-valuation",
        "ai-agentic-systems",
        "industry-applications",
        "management-philosophy",
      ]),
      authors: z.array(ref("authors")).min(1),
    })
    .superRefine(enforceGate("insights"));

  const research = z
    .object({
      ...common,
      abstract: z.string().min(1),
      authors: z.array(ref("authors")).min(1),
      version: z.string().min(1),
      methodology: z.string().min(1),
      limitations: z.string().min(1),
      download: z.object({ url: z.string(), format: z.string(), size: z.string() }).optional(),
    })
    .superRefine(enforceGate("research"));

  const caseStudies = z
    .object({
      ...common,
      /** Never present simulated results as customer achievements (brief §16.3). */
      evidenceType: z.enum(["documented", "anonymized", "hypothetical", "simulation"]),
      industry: ref("industries"),
      measurementPeriod: z.string().optional(),
    })
    .superRefine(enforceGate("caseStudies"));

  const resources = z
    .object({
      ...common,
      format: z.enum(["PDF", "XLSX", "HTML", "CSV", "EPUB"]),
      url: z.string().min(1),
      fileSize: z.string().min(1),
      version: z.string().min(1),
      license: z.string().min(1),
      audience: z.string().min(1),
    })
    .superRefine(enforceGate("resources"));

  const authors = z.object({
    name: z.string().min(1),
    role: z.string().min(1),
    shortBio: z.string().min(1),
    links: z.array(z.object({ label: z.string(), url: z.url() })).default([]),
    /** Path under /public; omitted until an approved portrait exists. */
    portrait: z.string().optional(),
  });

  const references = z.object({
    title: z.string().min(1),
    authors: z.array(z.string()).default([]),
    publisher: z.string().optional(),
    url: z.url().optional(),
    date: z.string().optional(),
    accessed: z.string().optional(),
  });

  return {
    book,
    framework,
    metrics,
    industries,
    glossary,
    insights,
    research,
    caseStudies,
    resources,
    authors,
    references,
  };
}
