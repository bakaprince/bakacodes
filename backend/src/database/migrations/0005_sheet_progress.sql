-- BakaCodes D1 Migration 0005: Manual Problem Sheet Progress

CREATE TABLE IF NOT EXISTS sheet_progress (
  user_id TEXT NOT NULL,
  sheet_id TEXT NOT NULL,
  problem_key TEXT NOT NULL,
  completed_at TEXT NOT NULL,
  PRIMARY KEY (user_id, sheet_id, problem_key),
  FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
);

CREATE INDEX IF NOT EXISTS idx_sheet_progress_user_sheet
  ON sheet_progress(user_id, sheet_id);
