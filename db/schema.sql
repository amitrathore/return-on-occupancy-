-- Cloudflare D1 database "roo-forms" (binding DB). Applied 2026-12-02.
CREATE TABLE IF NOT EXISTS submissions (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  kind TEXT NOT NULL CHECK (kind IN ('contact','updates')),
  email TEXT NOT NULL,
  name TEXT,
  organization TEXT,
  industry TEXT,
  category TEXT,
  message TEXT,
  source TEXT,
  consent INTEGER NOT NULL DEFAULT 0,
  created_at TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%SZ','now'))
);
CREATE INDEX IF NOT EXISTS idx_submissions_kind_created ON submissions(kind, created_at);
CREATE UNIQUE INDEX IF NOT EXISTS idx_updates_email ON submissions(email) WHERE kind = 'updates';
