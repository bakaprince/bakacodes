import type {
  ConnectedProfile,
  ConnectionStatus,
  DataFreshness,
  PlatformActivity,
  PlatformId,
  PlatformStatistics,
  RatingPoint,
} from '@bakacodes/shared';
import type { NormalizedProfileSnapshot } from '../../integrations/base/adapter.js';

interface JoinedProfileRow {
  id: string;
  platform_id: string;
  username: string;
  display_name: string | null;
  profile_url: string;
  avatar_url: string | null;
  connection_status: string;
  last_synced_at: string | null;
  last_error: string | null;
  is_demo: number;
  created_at: string;
  rating: number | null;
  max_rating: number | null;
  rank_label: string | null;
  solved_count: number | null;
  easy_solved: number | null;
  medium_solved: number | null;
  hard_solved: number | null;
  submission_count: number | null;
  contest_count: number | null;
  rating_history_json: string | null;
  recent_activity_json: string | null;
  fetched_at: string | null;
}

function computeFreshness(fetchedAt: string | null, status: string): DataFreshness {
  if (!fetchedAt) return 'unavailable';
  if (status === 'error' || status === 'stale') return 'stale';
  const ageMs = Date.now() - new Date(fetchedAt).getTime();
  if (Number.isNaN(ageMs)) return 'unavailable';
  if (ageMs < 15 * 60 * 1000) return 'live';
  if (ageMs < 6 * 60 * 60 * 1000) return 'cached';
  return 'stale';
}

function safeParseJson<T>(raw: string | null, fallback: T): T {
  if (!raw) return fallback;
  try {
    return JSON.parse(raw) as T;
  } catch {
    return fallback;
  }
}

function mapRowToProfile(row: JoinedProfileRow): ConnectedProfile {
  const statistics: PlatformStatistics | null = row.fetched_at
    ? {
        connectedProfileId: row.id,
        rating: row.rating,
        maxRating: row.max_rating,
        rankLabel: row.rank_label,
        solvedCount: row.solved_count,
        easySolved: row.easy_solved,
        mediumSolved: row.medium_solved,
        hardSolved: row.hard_solved,
        submissionCount: row.submission_count,
        contestCount: row.contest_count,
        fetchedAt: row.fetched_at,
        freshness: computeFreshness(row.fetched_at, row.connection_status),
      }
    : null;

  return {
    id: row.id,
    platformId: row.platform_id as PlatformId,
    username: row.username,
    displayName: row.display_name,
    profileUrl: row.profile_url,
    avatarUrl: row.avatar_url,
    connectionStatus: row.connection_status as ConnectionStatus,
    lastSyncedAt: row.last_synced_at,
    lastError: row.last_error,
    isDemo: row.is_demo === 1,
    createdAt: row.created_at,
    statistics,
    ratingHistory: safeParseJson<RatingPoint[]>(row.rating_history_json, []),
    recentActivity: safeParseJson<PlatformActivity[]>(row.recent_activity_json, []),
  };
}

export class ProfileRepository {
  constructor(private readonly db: D1Database) {}

  async listProfiles(userId: string): Promise<ConnectedProfile[]> {
    const query = `
      SELECT
        p.id, p.platform_id, p.username, p.display_name, p.profile_url,
        p.avatar_url, p.connection_status, p.last_synced_at, p.last_error,
        p.is_demo, p.created_at,
        s.rating, s.max_rating, s.rank_label, s.solved_count,
        s.easy_solved, s.medium_solved, s.hard_solved,
        s.submission_count, s.contest_count,
        s.rating_history_json, s.recent_activity_json, s.fetched_at
      FROM connected_profiles p
      LEFT JOIN platform_statistics s ON s.connected_profile_id = p.id
      WHERE p.user_id = ?
      ORDER BY p.created_at DESC
    `;
    const result = await this.db.prepare(query).bind(userId).all<JoinedProfileRow>();
    return (result.results ?? []).map(mapRowToProfile);
  }

  async getProfileById(id: string, userId: string): Promise<ConnectedProfile | null> {
    const query = `
      SELECT
        p.id, p.platform_id, p.username, p.display_name, p.profile_url,
        p.avatar_url, p.connection_status, p.last_synced_at, p.last_error,
        p.is_demo, p.created_at,
        s.rating, s.max_rating, s.rank_label, s.solved_count,
        s.easy_solved, s.medium_solved, s.hard_solved,
        s.submission_count, s.contest_count,
        s.rating_history_json, s.recent_activity_json, s.fetched_at
      FROM connected_profiles p
      LEFT JOIN platform_statistics s ON s.connected_profile_id = p.id
      WHERE p.id = ? AND p.user_id = ?
      LIMIT 1
    `;
    const row = await this.db.prepare(query).bind(id, userId).first<JoinedProfileRow>();
    return row ? mapRowToProfile(row) : null;
  }

  async findByPlatformAndUsername(
    userId: string,
    platformId: PlatformId,
    username: string
  ): Promise<ConnectedProfile | null> {
    const query = `
      SELECT
        p.id, p.platform_id, p.username, p.display_name, p.profile_url,
        p.avatar_url, p.connection_status, p.last_synced_at, p.last_error,
        p.is_demo, p.created_at,
        s.rating, s.max_rating, s.rank_label, s.solved_count,
        s.easy_solved, s.medium_solved, s.hard_solved,
        s.submission_count, s.contest_count,
        s.rating_history_json, s.recent_activity_json, s.fetched_at
      FROM connected_profiles p
      LEFT JOIN platform_statistics s ON s.connected_profile_id = p.id
      WHERE p.user_id = ? AND p.platform_id = ? AND LOWER(p.username) = LOWER(?)
      LIMIT 1
    `;
    const row = await this.db
      .prepare(query)
      .bind(userId, platformId, username)
      .first<JoinedProfileRow>();
    return row ? mapRowToProfile(row) : null;
  }

  async upsertProfileWithSnapshot(
    id: string,
    userId: string,
    snapshot: NormalizedProfileSnapshot,
    isDemo = false
  ): Promise<ConnectedProfile> {
    const now = new Date().toISOString();
    const statsId = `stats-${id}`;
    const logId = `log-${crypto.randomUUID()}`;

    await this.db.batch([
      this.db
        .prepare(
          `INSERT INTO connected_profiles (
            id, user_id, platform_id, username, display_name, profile_url, avatar_url,
            connection_status, last_synced_at, last_error, is_demo, created_at, updated_at
          ) VALUES (?, ?, ?, ?, ?, ?, ?, 'connected', ?, NULL, ?, ?, ?)
          ON CONFLICT(id) DO UPDATE SET
            display_name = excluded.display_name,
            profile_url = excluded.profile_url,
            avatar_url = excluded.avatar_url,
            connection_status = 'connected',
            last_synced_at = excluded.last_synced_at,
            last_error = NULL,
            updated_at = excluded.updated_at`
        )
        .bind(
          id,
          userId,
          snapshot.platformId,
          snapshot.username,
          snapshot.displayName,
          snapshot.profileUrl,
          snapshot.avatarUrl,
          snapshot.fetchedAt,
          isDemo ? 1 : 0,
          now,
          now
        ),
      this.db
        .prepare(
          `INSERT INTO platform_statistics (
            id, connected_profile_id, rating, max_rating, rank_label,
            solved_count, easy_solved, medium_solved, hard_solved,
            submission_count, contest_count, rating_history_json, recent_activity_json, fetched_at
          ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
          ON CONFLICT(connected_profile_id) DO UPDATE SET
            rating = excluded.rating,
            max_rating = excluded.max_rating,
            rank_label = excluded.rank_label,
            solved_count = excluded.solved_count,
            easy_solved = excluded.easy_solved,
            medium_solved = excluded.medium_solved,
            hard_solved = excluded.hard_solved,
            submission_count = excluded.submission_count,
            contest_count = excluded.contest_count,
            rating_history_json = excluded.rating_history_json,
            recent_activity_json = excluded.recent_activity_json,
            fetched_at = excluded.fetched_at`
        )
        .bind(
          statsId,
          id,
          snapshot.rating,
          snapshot.maxRating,
          snapshot.rankLabel,
          snapshot.solvedCount,
          snapshot.easySolved,
          snapshot.mediumSolved,
          snapshot.hardSolved,
          snapshot.submissionCount,
          snapshot.contestCount,
          JSON.stringify(snapshot.ratingHistory),
          JSON.stringify(snapshot.recentActivity),
          snapshot.fetchedAt
        ),
      this.db
        .prepare(
          `INSERT INTO sync_logs (id, connected_profile_id, status, started_at, completed_at, error_code, error_message)
           VALUES (?, ?, 'success', ?, ?, NULL, NULL)`
        )
        .bind(logId, id, now, now),
    ]);

    const saved = await this.getProfileById(id, userId);
    if (!saved) {
      throw new Error('Failed to load persisted profile.');
    }
    return saved;
  }

  async createLinkedProfile(
    id: string,
    userId: string,
    platformId: PlatformId,
    username: string,
    profileUrl: string
  ): Promise<ConnectedProfile> {
    const now = new Date().toISOString();
    await this.db
      .prepare(
        `INSERT INTO connected_profiles (
          id, user_id, platform_id, username, display_name, profile_url, avatar_url,
          connection_status, last_synced_at, last_error, is_demo, created_at, updated_at
        ) VALUES (?, ?, ?, ?, ?, ?, NULL, 'linked', NULL, NULL, 0, ?, ?)`
      )
      .bind(id, userId, platformId, username, username, profileUrl, now, now)
      .run();

    const saved = await this.getProfileById(id, userId);
    if (!saved) {
      throw new Error('Failed to load linked profile.');
    }
    return saved;
  }

  async markSyncError(
    id: string,
    userId: string,
    errorCode: string,
    errorMessage: string
  ): Promise<void> {
    const now = new Date().toISOString();
    const logId = `log-${crypto.randomUUID()}`;
    await this.db.batch([
      this.db
        .prepare(
          `UPDATE connected_profiles
           SET connection_status = 'error', last_error = ?, updated_at = ?
           WHERE id = ? AND user_id = ?`
        )
        .bind(errorMessage, now, id, userId),
      this.db
        .prepare(
          `INSERT INTO sync_logs (id, connected_profile_id, status, started_at, completed_at, error_code, error_message)
           VALUES (?, ?, 'failed', ?, ?, ?, ?)`
        )
        .bind(logId, id, now, now, errorCode, errorMessage),
    ]);
  }

  async deleteProfile(id: string, userId: string): Promise<boolean> {
    const res = await this.db
      .prepare('DELETE FROM connected_profiles WHERE id = ? AND user_id = ?')
      .bind(id, userId)
      .run();
    return (res.meta.changes ?? 0) > 0;
  }
}
