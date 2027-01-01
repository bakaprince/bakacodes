-- BakaCodes D1 Initial Schema (Free-tier first, parameterized queries)

CREATE TABLE IF NOT EXISTS connected_profiles (
  id TEXT PRIMARY KEY,
  platform_id TEXT NOT NULL,
  username TEXT NOT NULL,
  display_name TEXT,
  profile_url TEXT NOT NULL,
  avatar_url TEXT,
  connection_status TEXT NOT NULL DEFAULT 'connected',
  last_synced_at TEXT,
  last_error TEXT,
  is_demo INTEGER NOT NULL DEFAULT 0,
  created_at TEXT NOT NULL,
  updated_at TEXT NOT NULL,
  UNIQUE(platform_id, username)
);

CREATE TABLE IF NOT EXISTS platform_statistics (
  id TEXT PRIMARY KEY,
  connected_profile_id TEXT NOT NULL UNIQUE,
  rating INTEGER,
  max_rating INTEGER,
  rank_label TEXT,
  solved_count INTEGER,
  easy_solved INTEGER,
  medium_solved INTEGER,
  hard_solved INTEGER,
  submission_count INTEGER,
  contest_count INTEGER,
  rating_history_json TEXT NOT NULL DEFAULT '[]',
  recent_activity_json TEXT NOT NULL DEFAULT '[]',
  fetched_at TEXT NOT NULL,
  FOREIGN KEY (connected_profile_id) REFERENCES connected_profiles(id) ON DELETE CASCADE
);

CREATE TABLE IF NOT EXISTS sync_logs (
  id TEXT PRIMARY KEY,
  connected_profile_id TEXT NOT NULL,
  status TEXT NOT NULL,
  started_at TEXT NOT NULL,
  completed_at TEXT,
  error_code TEXT,
  error_message TEXT,
  FOREIGN KEY (connected_profile_id) REFERENCES connected_profiles(id) ON DELETE CASCADE
);

CREATE INDEX IF NOT EXISTS idx_connected_profiles_platform ON connected_profiles(platform_id);
CREATE INDEX IF NOT EXISTS idx_sync_logs_profile ON sync_logs(connected_profile_id, started_at DESC);
