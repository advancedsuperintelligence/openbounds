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
  curator TEXT
);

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
  model TEXT
);

CREATE INDEX IF NOT EXISTS idx_credits_handle ON credits(handle);
CREATE INDEX IF NOT EXISTS idx_credits_problem ON credits(problem_id);
CREATE INDEX IF NOT EXISTS idx_credits_credited_at ON credits(credited_at);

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
  ip_hash TEXT,
  created_at TEXT NOT NULL
);

CREATE INDEX IF NOT EXISTS idx_feedback_created_at ON feedback(created_at);
CREATE INDEX IF NOT EXISTS idx_feedback_ip_hash_created ON feedback(ip_hash, created_at);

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

CREATE INDEX IF NOT EXISTS idx_notes_problem ON notes(problem_id, created_at DESC);
