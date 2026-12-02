/**
 * The publishing gate (brief §24.5).
 *
 * Workflow: draft → editorial-review → financial-review → author-approval → published → (revised | archived)
 *
 * A content entry is public only when ALL of these hold:
 *   1. status is "published"
 *   2. author approval is recorded
 *   3. financial review is recorded, if the content type requires it
 *   4. publishedAt is set and not in the future (relative to the build)
 *
 * Production builds include only public entries. Preview builds (protected
 * Cloudflare preview deployments) also include unpublished drafts, marked
 * noindex with a visible banner. Preview mode can never be enabled on the
 * production branch.
 */

export const STATUSES = [
  "draft",
  "editorial-review",
  "financial-review",
  "author-approval",
  "published",
  "archived",
] as const;
export type Status = (typeof STATUSES)[number];

export interface Approvals {
  editorial?: Date | undefined;
  financial?: Date | undefined;
  author?: Date | undefined;
}

export interface Publishable {
  status: Status;
  approvals: Approvals;
  publishedAt?: Date | undefined;
}

export interface GateOptions {
  /** Whether this content type needs a recorded financial review before publication. */
  requiresFinancialReview: boolean;
  /** Build time. */
  now?: Date;
}

export type GateFailure =
  | "not-published-status"
  | "missing-author-approval"
  | "missing-financial-review"
  | "missing-publish-date"
  | "scheduled";

/** Reasons an entry is not public; empty when it is public. */
export function gateFailures(entry: Publishable, opts: GateOptions): GateFailure[] {
  const now = opts.now ?? new Date();
  const failures: GateFailure[] = [];
  if (entry.status !== "published") failures.push("not-published-status");
  if (!entry.approvals.author) failures.push("missing-author-approval");
  if (opts.requiresFinancialReview && !entry.approvals.financial) failures.push("missing-financial-review");
  if (!entry.publishedAt) failures.push("missing-publish-date");
  else if (entry.publishedAt.getTime() > now.getTime()) failures.push("scheduled");
  return failures;
}

export function isPublic(entry: Publishable, opts: GateOptions): boolean {
  return gateFailures(entry, opts).length === 0;
}

/** Whether an entry is included in this build. Archived entries are never included. */
export function isIncluded(entry: Publishable, opts: GateOptions & { preview: boolean }): boolean {
  if (entry.status === "archived") return false;
  return opts.preview || isPublic(entry, opts);
}

export interface BuildEnvironment {
  ROO_PREVIEW?: string | undefined;
  /** Set by Cloudflare Pages to the branch being built. */
  CF_PAGES_BRANCH?: string | undefined;
}

export const PRODUCTION_BRANCH = "main";

/**
 * Resolve preview mode from the build environment.
 * Throws if preview is requested on the production branch, so drafts can never
 * reach the public site by misconfiguration.
 */
export function resolvePreviewMode(env: BuildEnvironment): boolean {
  const requested = env.ROO_PREVIEW === "true" || env.ROO_PREVIEW === "1";
  if (requested && env.CF_PAGES_BRANCH === PRODUCTION_BRANCH) {
    throw new Error(
      "ROO_PREVIEW is enabled on the production branch. Drafts must never be built for production; unset ROO_PREVIEW for main.",
    );
  }
  return requested;
}

/** Messages used by schema validation and the content check. */
export const GATE_MESSAGES: Record<GateFailure, string> = {
  "not-published-status": "Status is not 'published'.",
  "missing-author-approval": "Author approval date (approvals.author) is required before publishing.",
  "missing-financial-review": "Financial review date (approvals.financial) is required for this content type.",
  "missing-publish-date": "publishedAt is required for published content.",
  scheduled: "publishedAt is in the future; the entry will appear after that date on the next build.",
};
