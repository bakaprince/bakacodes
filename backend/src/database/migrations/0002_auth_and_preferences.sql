-- BakaCodes D1 Migration 0002: Users, Sessions, User Preferences, and User-Scoped Profiles

CREATE TABLE IF NOT EXISTS users (
  id TEXT PRIMARY KEY,
  username TEXT NOT NULL UNIQUE,
  password_hash TEXT NOT NULL,
  password_salt TEXT NOT NULL,
  created_at TEXT NOT NULL,
  updated_at TEXT NOT NULL
);

CREATE TABLE IF NOT EXISTS sessions (
  id TEXT PRIMARY KEY,
  user_id TEXT NOT NULL,
  token_hash TEXT NOT NULL UNIQUE,
  expires_at TEXT NOT NULL,
  created_at TEXT NOT NULL,
  FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
);

CREATE TABLE IF NOT EXISTS user_preferences (
  user_id TEXT PRIMARY KEY,
  weekly_goal INTEGER NOT NULL DEFAULT 15,
  focus_mode TEXT NOT NULL DEFAULT 'balanced',
  table_density TEXT NOT NULL DEFAULT 'comfortable',
  section_order_json TEXT NOT NULL DEFAULT '["bento","queue","calendar","timeline"]',
  hidden_sections_json TEXT NOT NULL DEFAULT '[]',
  updated_at TEXT NOT NULL,
  FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
);

-- Recreate connected_profiles with user_id isolation and per-user uniqueness
DROP TABLE IF EXISTS sync_logs;
DROP TABLE IF EXISTS platform_statistics;
DROP TABLE IF EXISTS connected_profiles;

CREATE TABLE connected_profiles (
  id TEXT PRIMARY KEY,
  user_id TEXT NOT NULL,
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
  UNIQUE(user_id, platform_id, username),
  FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
);

CREATE TABLE platform_statistics (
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

CREATE TABLE sync_logs (
  id TEXT PRIMARY KEY,
  connected_profile_id TEXT NOT NULL,
  status TEXT NOT NULL,
  started_at TEXT NOT NULL,
  completed_at TEXT,
  error_code TEXT,
  error_message TEXT,
  FOREIGN KEY (connected_profile_id) REFERENCES connected_profiles(id) ON DELETE CASCADE
);

CREATE INDEX IF NOT EXISTS idx_users_username ON users(LOWER(username));
CREATE INDEX IF NOT EXISTS idx_sessions_token ON sessions(token_hash);
CREATE INDEX IF NOT EXISTS idx_connected_profiles_user ON connected_profiles(user_id, platform_id);
CREATE INDEX IF NOT EXISTS idx_sync_logs_profile ON sync_logs(connected_profile_id, started_at DESC);
