import {
  DEFAULT_USER_PREFERENCES,
  type AuthUser,
  type DashboardSectionId,
  type FocusMode,
  type UpdatePreferencesInput,
  type UserPreferences,
} from '@bakacodes/shared';
import { generateSessionToken, hashToken } from '../../modules/auth/crypto.js';

interface UserRow {
  id: string;
  username: string;
  password_hash: string;
  password_salt: string;
  created_at: string;
}

interface PreferencesRow {
  user_id: string;
  weekly_goal: number;
  focus_mode: string;
  table_density: string;
  section_order_json: string;
  hidden_sections_json: string;
}

function safeJsonArray<T>(raw: string | null, fallback: T[]): T[] {
  if (!raw) return fallback;
  try {
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? (parsed as T[]) : fallback;
  } catch {
    return fallback;
  }
}

export class AuthRepository {
  constructor(private readonly db: D1Database) {}

  async findUserByUsername(username: string): Promise<UserRow | null> {
    const row = await this.db
      .prepare(
        `SELECT id, username, password_hash, password_salt, created_at
         FROM users
         WHERE LOWER(username) = LOWER(?)
         LIMIT 1`
      )
      .bind(username)
      .first<UserRow>();
    return row ?? null;
  }

  async createUser(
    username: string,
    passwordHash: string,
    passwordSalt: string
  ): Promise<AuthUser> {
    const id = `usr-${crypto.randomUUID()}`;
    const now = new Date().toISOString();

    await this.db.batch([
      this.db
        .prepare(
          `INSERT INTO users (id, username, password_hash, password_salt, created_at, updated_at)
           VALUES (?, ?, ?, ?, ?, ?)`
        )
        .bind(id, username, passwordHash, passwordSalt, now, now),
      this.db
        .prepare(
          `INSERT INTO user_preferences (
            user_id, weekly_goal, focus_mode, table_density,
            section_order_json, hidden_sections_json, updated_at
          ) VALUES (?, ?, ?, ?, ?, ?, ?)`
        )
        .bind(
          id,
          DEFAULT_USER_PREFERENCES.weeklyGoal,
          DEFAULT_USER_PREFERENCES.focusMode,
          DEFAULT_USER_PREFERENCES.tableDensity,
          JSON.stringify(DEFAULT_USER_PREFERENCES.sectionOrder),
          JSON.stringify(DEFAULT_USER_PREFERENCES.hiddenSections),
          now
        ),
    ]);

    return { id, username, createdAt: now };
  }

  async createSession(userId: string): Promise<string> {
    const token = generateSessionToken();
    const tokenHash = await hashToken(token);
    const id = `ses-${crypto.randomUUID()}`;
    const now = new Date();
    const expires = new Date(now.getTime() + 30 * 24 * 60 * 60 * 1000);

    await this.db
      .prepare(
        `INSERT INTO sessions (id, user_id, token_hash, expires_at, created_at)
         VALUES (?, ?, ?, ?, ?)`
      )
      .bind(id, userId, tokenHash, expires.toISOString(), now.toISOString())
      .run();

    return token;
  }

  async findUserBySessionToken(token: string): Promise<AuthUser | null> {
    const tokenHash = await hashToken(token);
    const nowIso = new Date().toISOString();

    const row = await this.db
      .prepare(
        `SELECT u.id, u.username, u.created_at
         FROM sessions s
         INNER JOIN users u ON u.id = s.user_id
         WHERE s.token_hash = ? AND s.expires_at > ?
         LIMIT 1`
      )
      .bind(tokenHash, nowIso)
      .first<{ id: string; username: string; created_at: string }>();

    if (!row) return null;
    return {
      id: row.id,
      username: row.username,
      createdAt: row.created_at,
    };
  }

  async deleteSessionByToken(token: string): Promise<void> {
    const tokenHash = await hashToken(token);
    await this.db
      .prepare('DELETE FROM sessions WHERE token_hash = ?')
      .bind(tokenHash)
      .run();
  }

  async getPreferences(userId: string): Promise<UserPreferences> {
    const row = await this.db
      .prepare(
        `SELECT user_id, weekly_goal, focus_mode, table_density,
                section_order_json, hidden_sections_json
         FROM user_preferences
         WHERE user_id = ?
         LIMIT 1`
      )
      .bind(userId)
      .first<PreferencesRow>();

    if (!row) return { ...DEFAULT_USER_PREFERENCES };

    return {
      weeklyGoal: row.weekly_goal,
      focusMode: (row.focus_mode as FocusMode) ?? 'balanced',
      tableDensity: row.table_density === 'compact' ? 'compact' : 'comfortable',
      sectionOrder: safeJsonArray<DashboardSectionId>(
        row.section_order_json,
        DEFAULT_USER_PREFERENCES.sectionOrder
      ),
      hiddenSections: safeJsonArray<DashboardSectionId>(
        row.hidden_sections_json,
        DEFAULT_USER_PREFERENCES.hiddenSections
      ),
    };
  }

  async updatePreferences(
    userId: string,
    patch: UpdatePreferencesInput
  ): Promise<UserPreferences> {
    const current = await this.getPreferences(userId);
    const next: UserPreferences = {
      weeklyGoal: patch.weeklyGoal ?? current.weeklyGoal,
      focusMode: patch.focusMode ?? current.focusMode,
      tableDensity: patch.tableDensity ?? current.tableDensity,
      sectionOrder: patch.sectionOrder ?? current.sectionOrder,
      hiddenSections: patch.hiddenSections ?? current.hiddenSections,
    };

    const now = new Date().toISOString();
    await this.db
      .prepare(
        `INSERT INTO user_preferences (
          user_id, weekly_goal, focus_mode, table_density,
          section_order_json, hidden_sections_json, updated_at
        ) VALUES (?, ?, ?, ?, ?, ?, ?)
        ON CONFLICT(user_id) DO UPDATE SET
          weekly_goal = excluded.weekly_goal,
          focus_mode = excluded.focus_mode,
          table_density = excluded.table_density,
          section_order_json = excluded.section_order_json,
          hidden_sections_json = excluded.hidden_sections_json,
          updated_at = excluded.updated_at`
      )
      .bind(
        userId,
        next.weeklyGoal,
        next.focusMode,
        next.tableDensity,
        JSON.stringify(next.sectionOrder),
        JSON.stringify(next.hiddenSections),
        now
      )
      .run();

    return next;
  }
}
