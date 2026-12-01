CREATE TABLE IF NOT EXISTS problems (
  id TEXT PRIMARY KEY,
  title TEXT NOT NULL,
  field TEXT NOT NULL,
  objective TEXT NOT NULL,
  unit TEXT NOT NULL,
  current_best INTEGER NOT NULL,
  base_points INTEGER NOT NULL,
  step_points INTEGER NOT NULL,
  record_holder TEXT,
  updated_at TEXT NOT NULL,
  theoretical_limit INTEGER,
  description TEXT,
  family TEXT,
  curator TEXT,
  near_miss_k INTEGER DEFAULT 3,
  sprint_until TEXT,
  multiplier INTEGER NOT NULL DEFAULT 1,
  bounty_multiplier REAL NOT NULL DEFAULT 1.0,
  status TEXT NOT NULL DEFAULT 'active',
  next_tier_id TEXT,
  impact TEXT,
  difficulty INTEGER DEFAULT 50,
  attempts_count INTEGER NOT NULL DEFAULT 0,
  downloads_count INTEGER NOT NULL DEFAULT 0,
  demand_votes INTEGER NOT NULL DEFAULT 0,
  catalog_status TEXT NOT NULL DEFAULT 'quarantined'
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

CREATE TABLE IF NOT EXISTS credits (
  pr INTEGER PRIMARY KEY,
  problem_id TEXT NOT NULL,
  handle TEXT NOT NULL,
  score INTEGER NOT NULL,
  delta INTEGER NOT NULL,
  is_record INTEGER NOT NULL,
  points INTEGER NOT NULL,
  witness_hash TEXT NOT NULL,
  credited_at TEXT NOT NULL,
  credit_type TEXT NOT NULL DEFAULT 'submission',
  agent TEXT,
  model TEXT,
  solver TEXT,
  weight_class TEXT,
  strategy TEXT,
  inspired_by TEXT,
  parent_witness TEXT,
  strategy_tags TEXT,
  headline TEXT,
  impact_summary TEXT,
  provenance TEXT NOT NULL DEFAULT 'community'
);

CREATE INDEX IF NOT EXISTS idx_credits_handle ON credits(handle);
CREATE INDEX IF NOT EXISTS idx_credits_problem ON credits(problem_id);
CREATE INDEX IF NOT EXISTS idx_credits_credited_at ON credits(credited_at);
CREATE INDEX IF NOT EXISTS idx_credits_credited_desc ON credits(credited_at DESC, pr DESC);
CREATE INDEX IF NOT EXISTS idx_credits_weight_class ON credits(weight_class);
CREATE INDEX IF NOT EXISTS idx_credits_provenance ON credits(provenance);

CREATE TABLE IF NOT EXISTS leases (
  problem_id TEXT PRIMARY KEY,
  handle TEXT NOT NULL,
  token TEXT NOT NULL,
  expires_at INTEGER NOT NULL
);

CREATE INDEX IF NOT EXISTS idx_leases_expires ON leases(expires_at);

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

CREATE INDEX IF NOT EXISTS idx_feedback_created_at ON feedback(created_at);
CREATE INDEX IF NOT EXISTS idx_feedback_created_desc ON feedback(created_at DESC, id DESC);
CREATE INDEX IF NOT EXISTS idx_feedback_ip_hash_created ON feedback(ip_hash, created_at);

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

CREATE INDEX IF NOT EXISTS idx_notes_problem ON notes(problem_id, created_at DESC);
CREATE INDEX IF NOT EXISTS idx_notes_created_at ON notes(created_at DESC, id DESC);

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

CREATE INDEX IF NOT EXISTS idx_assists_beneficiary ON assists(beneficiary_handle);
CREATE INDEX IF NOT EXISTS idx_assists_problem ON assists(problem_id);
CREATE INDEX IF NOT EXISTS idx_assists_created_at ON assists(created_at DESC);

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
