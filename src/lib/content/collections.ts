/**
 * Build-time content access that applies the publishing gate.
 * Pages must use these helpers instead of calling getCollection directly.
 */
import { getCollection, type CollectionEntry } from "astro:content";
import { isIncluded, isPublic, resolvePreviewMode, type Publishable } from "./publishing";
import { REQUIRES_FINANCIAL_REVIEW } from "./schemas";

export type GatedCollection =
  | "book"
  | "framework"
  | "metrics"
  | "industries"
  | "glossary"
  | "insights"
  | "research"
  | "caseStudies"
  | "resources";

/** True on protected preview deployments, where drafts are shown with a banner and noindex. */
export const PREVIEW = resolvePreviewMode({
  ROO_PREVIEW: import.meta.env["ROO_PREVIEW"] ?? process.env["ROO_PREVIEW"],
  CF_PAGES_BRANCH: import.meta.env["CF_PAGES_BRANCH"] ?? process.env["CF_PAGES_BRANCH"],
});

const BUILD_TIME = new Date();

function gateOptions(collection: GatedCollection) {
  return { requiresFinancialReview: REQUIRES_FINANCIAL_REVIEW[collection] ?? true, now: BUILD_TIME };
}

/** Entries included in this build (public only, unless in preview). */
export async function getIncluded<C extends GatedCollection>(collection: C): Promise<CollectionEntry<C>[]> {
  const opts = { ...gateOptions(collection), preview: PREVIEW };
  return getCollection(collection, (entry) => isIncluded(entry.data as Publishable, opts));
}

/** Whether a specific entry is public (false means it renders only in preview, with a draft banner). */
export function entryIsPublic(collection: GatedCollection, data: Publishable): boolean {
  return isPublic(data, gateOptions(collection));
}

/** Filter relation targets to those included in this build, so published pages never link to drafts. */
export async function includedIds(collection: GatedCollection): Promise<Set<string>> {
  return new Set((await getIncluded(collection)).map((e) => e.id));
}
