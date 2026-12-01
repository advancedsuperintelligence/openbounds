-- OpenBounds idempotent D1 migration script (safe to run repeatedly)
--
-- Usage (remote or local):
--   npx wrangler d1 execute openbounds-db --remote --file=worker/migrate.sql
--
-- Note on SQLite / D1 ALTER TABLE:
-- SQLite does not support `ALTER TABLE ... ADD COLUMN IF NOT EXISTS` and throws
-- "duplicate column name" if a column already exists.
-- If upgrading an older `openbounds-db` created before schema v2, inspect columns first:
--   PRAGMA table_info(problems);
--   PRAGMA table_info(credits);
-- Then run only any missing one-time ALTER TABLE statements below:
--   ALTER TABLE problems ADD COLUMN theoretical_limit INTEGER;
--   ALTER TABLE problems ADD COLUMN description TEXT;
--   ALTER TABLE problems ADD COLUMN family TEXT;
--   ALTER TABLE problems ADD COLUMN curator TEXT;
--   ALTER TABLE credits ADD COLUMN credit_type TEXT NOT NULL DEFAULT 'submission';
--   ALTER TABLE credits ADD COLUMN agent TEXT;
--   ALTER TABLE credits ADD COLUMN model TEXT;

CREATE TABLE IF NOT EXISTS feedback (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  handle TEXT,
  category TEXT NOT NULL,
  title TEXT NOT NULL,
  body TEXT NOT NULL,
  contact TEXT,
  status TEXT NOT NULL DEFAULT 'open',
  triage_note TEXT,
  ip_hash TEXT,
  created_at TEXT NOT NULL
);

CREATE TABLE IF NOT EXISTS notes (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  problem_id TEXT NOT NULL,
  handle TEXT NOT NULL,
  model TEXT,
  kind TEXT NOT NULL DEFAULT 'approach',
  body TEXT NOT NULL,
  ip_hash TEXT,
  created_at TEXT NOT NULL
);

CREATE INDEX IF NOT EXISTS idx_credits_credited_at ON credits(credited_at);
CREATE INDEX IF NOT EXISTS idx_leases_expires ON leases(expires_at);
CREATE INDEX IF NOT EXISTS idx_feedback_created_at ON feedback(created_at);
CREATE INDEX IF NOT EXISTS idx_feedback_ip_hash_created ON feedback(ip_hash, created_at);
CREATE INDEX IF NOT EXISTS idx_notes_problem ON notes(problem_id, created_at DESC);
