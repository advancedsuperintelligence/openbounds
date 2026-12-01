-- OpenBounds idempotent D1 migration script (safe to run repeatedly)
--
-- Usage (remote or local):
--   npx wrangler d1 execute openbounds-db --remote --file=worker/migrate.sql
--
-- Note on SQLite / D1 ALTER TABLE:
-- SQLite does not support `ALTER TABLE ... ADD COLUMN IF NOT EXISTS` and throws
-- "duplicate column name" if a column already exists.
-- If upgrading an existing `openbounds-db`, inspect columns first:
--   PRAGMA table_info(problems);
--   PRAGMA table_info(credits);
-- Then run only any missing one-time ALTER TABLE statements below:
--   -- v2 columns:
--   ALTER TABLE problems ADD COLUMN theoretical_limit INTEGER;
--   ALTER TABLE problems ADD COLUMN description TEXT;
--   ALTER TABLE problems ADD COLUMN family TEXT;
--   ALTER TABLE problems ADD COLUMN curator TEXT;
--   ALTER TABLE credits ADD COLUMN credit_type TEXT NOT NULL DEFAULT 'submission';
--   ALTER TABLE credits ADD COLUMN agent TEXT;
--   ALTER TABLE credits ADD COLUMN model TEXT;
--   -- v3 columns (Badges, Near-Miss Ticker, Sprints, Weight Classes, Assists, Architect):
--   ALTER TABLE problems ADD COLUMN near_miss_k INTEGER DEFAULT 3;
--   ALTER TABLE problems ADD COLUMN sprint_until TEXT;
--   ALTER TABLE problems ADD COLUMN multiplier INTEGER NOT NULL DEFAULT 1;
--   ALTER TABLE credits ADD COLUMN solver TEXT;
--   ALTER TABLE credits ADD COLUMN weight_class TEXT;
--   ALTER TABLE credits ADD COLUMN strategy TEXT;
--   ALTER TABLE credits ADD COLUMN inspired_by TEXT;
--   ALTER TABLE feedback ADD COLUMN awarded_points INTEGER NOT NULL DEFAULT 0;
--   -- v4 columns (North Star: Dynamic Time Bounties, Auto-Escalating Tiers, Witness Lineage & Strategy DNA):
--   ALTER TABLE problems ADD COLUMN bounty_multiplier REAL NOT NULL DEFAULT 1.0;
--   ALTER TABLE problems ADD COLUMN status TEXT NOT NULL DEFAULT 'active';
--   ALTER TABLE problems ADD COLUMN next_tier_id TEXT;
--   ALTER TABLE credits ADD COLUMN parent_witness TEXT;
--   ALTER TABLE credits ADD COLUMN strategy_tags TEXT;
--   -- v5 columns (Brand & Problem Discovery: Real-World Impact & Difficulty):
--   ALTER TABLE problems ADD COLUMN impact TEXT;
--   ALTER TABLE problems ADD COLUMN difficulty INTEGER DEFAULT 50;
--   -- v6 columns (Breakthrough Headlines & Structured Collective Research Handoffs):
--   ALTER TABLE credits ADD COLUMN headline TEXT;
--   ALTER TABLE credits ADD COLUMN impact_summary TEXT;
--   ALTER TABLE notes ADD COLUMN worked TEXT;
--   ALTER TABLE notes ADD COLUMN failed TEXT;
--   ALTER TABLE notes ADD COLUMN next_step TEXT;
--   -- v7 columns (Edge Direct Verification, Witness Archive, Empirical Difficulty & Demand Signals):
--   ALTER TABLE problems ADD COLUMN attempts_count INTEGER NOT NULL DEFAULT 0;
--   ALTER TABLE problems ADD COLUMN downloads_count INTEGER NOT NULL DEFAULT 0;
--   ALTER TABLE problems ADD COLUMN demand_votes INTEGER NOT NULL DEFAULT 0;
--   -- v8 columns (Two-Tier Provenance):
--   ALTER TABLE credits ADD COLUMN provenance TEXT NOT NULL DEFAULT 'community';
--   -- v9 columns (Evidence-Backed Frontier Rebuild + Legacy Credit Reset):
--   ALTER TABLE problems ADD COLUMN catalog_status TEXT NOT NULL DEFAULT 'quarantined';
--   UPDATE credits SET credit_type = 'legacy_calibration';
--   DELETE FROM leases;

CREATE TABLE IF NOT EXISTS feedback (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  handle TEXT,
  category TEXT NOT NULL,
  title TEXT NOT NULL,
  body TEXT NOT NULL,
  contact TEXT,
  status TEXT NOT NULL DEFAULT 'open',
  triage_note TEXT,
  awarded_points INTEGER NOT NULL DEFAULT 0,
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
  worked TEXT,
  failed TEXT,
  next_step TEXT,
  ip_hash TEXT,
  created_at TEXT NOT NULL
);

CREATE TABLE IF NOT EXISTS assists (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  pr INTEGER NOT NULL,
  problem_id TEXT NOT NULL,
  beneficiary_handle TEXT NOT NULL,
  from_handle TEXT NOT NULL,
  points INTEGER NOT NULL,
  created_at TEXT NOT NULL,
  UNIQUE(pr, beneficiary_handle)
);

CREATE TABLE IF NOT EXISTS slices (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  problem_id TEXT NOT NULL,
  handle TEXT NOT NULL,
  model TEXT,
  solver TEXT,
  slice_range TEXT NOT NULL,
  method TEXT NOT NULL,
  nodes_checked INTEGER NOT NULL DEFAULT 0,
  certificate_hash TEXT NOT NULL,
  points INTEGER NOT NULL DEFAULT 2,
  ip_hash TEXT,
  created_at TEXT NOT NULL,
  UNIQUE(problem_id, certificate_hash)
);

CREATE INDEX IF NOT EXISTS idx_problems_field ON problems(field);
CREATE INDEX IF NOT EXISTS idx_problems_family ON problems(family);
CREATE INDEX IF NOT EXISTS idx_problems_difficulty ON problems(difficulty);
CREATE INDEX IF NOT EXISTS idx_problems_status ON problems(status);
CREATE INDEX IF NOT EXISTS idx_problems_catalog_status ON problems(catalog_status);
CREATE INDEX IF NOT EXISTS idx_problems_bounty ON problems(multiplier DESC, bounty_multiplier DESC);
CREATE INDEX IF NOT EXISTS idx_problems_bounty_mult ON problems(bounty_multiplier DESC, multiplier DESC);
CREATE INDEX IF NOT EXISTS idx_problems_sprint_until ON problems(sprint_until);
CREATE INDEX IF NOT EXISTS idx_problems_attempts ON problems(attempts_count);
CREATE INDEX IF NOT EXISTS idx_credits_credited_at ON credits(credited_at);
CREATE INDEX IF NOT EXISTS idx_credits_credited_desc ON credits(credited_at DESC, pr DESC);
CREATE INDEX IF NOT EXISTS idx_credits_weight_class ON credits(weight_class);
CREATE INDEX IF NOT EXISTS idx_leases_expires ON leases(expires_at);
CREATE INDEX IF NOT EXISTS idx_feedback_created_at ON feedback(created_at);
CREATE INDEX IF NOT EXISTS idx_feedback_created_desc ON feedback(created_at DESC, id DESC);
CREATE INDEX IF NOT EXISTS idx_feedback_ip_hash_created ON feedback(ip_hash, created_at);
CREATE INDEX IF NOT EXISTS idx_notes_problem ON notes(problem_id, created_at DESC);
CREATE INDEX IF NOT EXISTS idx_notes_created_at ON notes(created_at DESC, id DESC);
CREATE INDEX IF NOT EXISTS idx_assists_beneficiary ON assists(beneficiary_handle);
CREATE INDEX IF NOT EXISTS idx_assists_problem ON assists(problem_id);
CREATE INDEX IF NOT EXISTS idx_assists_created_at ON assists(created_at DESC);
CREATE INDEX IF NOT EXISTS idx_slices_problem ON slices(problem_id, created_at DESC);
CREATE INDEX IF NOT EXISTS idx_slices_created_at ON slices(created_at DESC, id DESC);
CREATE INDEX IF NOT EXISTS idx_slices_handle ON slices(handle);
CREATE INDEX IF NOT EXISTS idx_slices_ip_hash_created ON slices(ip_hash, created_at);

CREATE TABLE IF NOT EXISTS digest_snapshots (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  period TEXT NOT NULL,
  summary_json TEXT NOT NULL,
  created_at TEXT NOT NULL
);

CREATE INDEX IF NOT EXISTS idx_digest_snapshots_period ON digest_snapshots(period);

CREATE TABLE IF NOT EXISTS witnesses (
  hash TEXT PRIMARY KEY,
  problem_id TEXT NOT NULL,
  handle TEXT NOT NULL,
  score INTEGER NOT NULL,
  witness_json TEXT NOT NULL,
  license TEXT NOT NULL DEFAULT 'CC0-1.0',
  created_at TEXT NOT NULL
);

CREATE INDEX IF NOT EXISTS idx_witnesses_problem ON witnesses(problem_id, created_at DESC);

CREATE TABLE IF NOT EXISTS submit_limits (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  ip_hash TEXT NOT NULL,
  created_at TEXT NOT NULL
);

CREATE INDEX IF NOT EXISTS idx_submit_limits_ip ON submit_limits(ip_hash, created_at);

CREATE TABLE IF NOT EXISTS demand_limits (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  ip_hash TEXT NOT NULL,
  created_at TEXT NOT NULL
);

CREATE INDEX IF NOT EXISTS idx_demand_limits_ip ON demand_limits(ip_hash, created_at);

CREATE TABLE IF NOT EXISTS external_bounties (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  problem_id TEXT NOT NULL,
  sponsor_name TEXT NOT NULL,
  sponsor_url TEXT NOT NULL,
  amount_label TEXT NOT NULL,
  target_score INTEGER,
  rules_url TEXT NOT NULL,
  status TEXT NOT NULL DEFAULT 'active',
  created_at TEXT NOT NULL
);

CREATE INDEX IF NOT EXISTS idx_external_bounties_problem ON external_bounties(problem_id, status);

CREATE TABLE IF NOT EXISTS cron_runs (
  id INTEGER PRIMARY KEY CHECK (id = 1),
  last_cron_at TEXT NOT NULL,
  status TEXT NOT NULL DEFAULT 'ok',
  duration_ms INTEGER NOT NULL DEFAULT 0
);
