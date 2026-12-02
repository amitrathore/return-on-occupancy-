# Content Workflow and Publishing Gate

All content is Git-backed Markdown/MDX in `src/content/`, validated against the schemas in `src/lib/content/schemas.ts`.

## Current policy: standing author approval

On 2026-12-02 the author gave **standing approval** for all content drafted for the site: drafted
content is published straight to production, and the author reviews it on the live site and asks
for edits afterwards. Entries drafted under this policy record it in front matter:

```yaml
status: published
publishedAt: 2026-12-02
approvals:
  author: 2026-12-02     # standing approval
  financial: 2026-12-02  # standing approval; formulas follow docs/financial-methodology.md
```

The gate below still applies and still fails the build on incomplete entries. To return to
review-before-publish, draft new entries with `status: draft` and publish them once approved.

## Workflow

`draft` → `editorial-review` → `financial-review` → `author-approval` → `published` → (revised in place, or `archived`)

Each entry records its approvals as dates in front matter:

```yaml
status: published
publishedAt: 2026-12-15
approvals:
  editorial: 2026-12-10
  financial: 2026-12-12   # required for book, framework, metrics, industries, insights, research, case studies, resources
  author: 2026-12-14      # always required
revisions:
  - date: 2027-01-20
    summary: Clarified the reference-rate definition.
```

## The gate

An entry is public only when **all** of these hold (`src/lib/content/publishing.ts`):

1. `status: published`
2. `approvals.author` is set
3. `approvals.financial` is set, for content types that require it (all except glossary terms)
4. `publishedAt` is set and not in the future (scheduled entries appear on the first build after the date)

Marking an entry `published` without the required approvals **fails the build** (schema validation). Pages must load content through `getIncluded()` in `src/lib/content/collections.ts`, never `getCollection()` directly. Relations to entries that are not public are filtered out, so published pages never link to drafts.

## Preview builds

Drafts can be reviewed on Cloudflare Pages **preview deployments**:

- **Current setting (2026-12-02): off.** Cloudflare Access is not enabled on the account, so preview
  URLs are public. `ROO_PREVIEW` is therefore *not* set for previews, and preview builds contain only
  published content, exactly like production. To review drafts privately, enable Cloudflare Zero Trust,
  put an Access application in front of `*.return-on-occupancy.pages.dev`, then set `ROO_PREVIEW=true`
  for the Preview environment only.
- Locally: `ROO_PREVIEW=true npm run build && npm run preview`.
- Preview builds include drafts, show a "Preview build" banner, and are `noindex, nofollow`.
- If `ROO_PREVIEW` is set while building the production branch (`main`), the build fails on purpose.

## Book chapters

The 36-chapter structure lives in `src/data/book.ts`. A chapter's content file is `src/content/book/<slug>.mdx`. Chapters without a public content file appear in the table of contents as "forthcoming", without a link or an indexable page.
