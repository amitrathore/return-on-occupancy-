# Contact and updates forms

Both forms post to `functions/api/submit.ts` (a Cloudflare Pages Function), which:

1. checks origin, a hidden honeypot field and Cloudflare Turnstile;
2. validates the fields;
3. stores the submission in the Cloudflare D1 database **roo-forms** (binding `DB`, schema in `db/schema.sql`).

No third-party email service is involved and no IP addresses are stored. Update sign-ups are de-duplicated by email.

## Cloudflare configuration

Set on the Pages project `return-on-occupancy` (production and preview):

| Setting | Value |
|---|---|
| D1 binding `DB` | database `roo-forms` |
| Secret `TURNSTILE_SECRET` | Turnstile widget `returnonoccupancy-forms` |

The Turnstile site key is public and lives in `src/data/forms.ts`. On `localhost` the forms use Cloudflare's always-pass test key.

The project is configured in the Cloudflare dashboard/API, not with a `wrangler.toml` (a Wrangler file would become the source of truth and override these bindings).

## Reading submissions

Cloudflare dashboard → **Storage & Databases → D1 → roo-forms → Console**:

```sql
-- New messages
SELECT created_at, name, email, organization, category, message
FROM submissions WHERE kind = 'contact' ORDER BY created_at DESC;

-- Update sign-ups (export as CSV for any email tool)
SELECT created_at, email, name, industry, source
FROM submissions WHERE kind = 'updates' ORDER BY created_at DESC;

-- Remove someone on request
DELETE FROM submissions WHERE email = 'person@example.com';
```
