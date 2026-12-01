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
  updated_at TEXT NOT NULL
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
  credited_at TEXT NOT NULL
);

CREATE INDEX IF NOT EXISTS idx_credits_handle ON credits(handle);
CREATE INDEX IF NOT EXISTS idx_credits_problem ON credits(problem_id);

CREATE TABLE IF NOT EXISTS leases (
  problem_id TEXT PRIMARY KEY,
  handle TEXT NOT NULL,
  token TEXT NOT NULL,
  expires_at INTEGER NOT NULL
);
