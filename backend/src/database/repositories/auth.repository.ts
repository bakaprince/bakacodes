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
  email: string | null;
  avatar_url: string | null;
  password_hash: string;
  password_salt: string;
  created_at: string;
}

interface OAuthStateRow {
  state: string;
  code_verifier: string;
  redirect_origin: string;
  expires_at: string;
}

interface OAuthTicketRow {
  code: string;
  user_id: string;
  is_new_user: number;
  expires_at: string;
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
        `SELECT id, username, email, avatar_url, password_hash, password_salt, created_at
         FROM users
         WHERE LOWER(username) = LOWER(?)
         LIMIT 1`
      )
      .bind(username)
      .first<UserRow>();
    return row ?? null;
  }

  async findUserById(userId: string): Promise<AuthUser | null> {
    const row = await this.db
      .prepare(
        `SELECT id, username, first_name, last_name, email, avatar_url, onboarding_completed, created_at
         FROM users
         WHERE id = ?
         LIMIT 1`
      )
      .bind(userId)
      .first<{
        id: string;
        username: string;
        first_name: string | null;
        last_name: string | null;
        email: string | null;
        avatar_url: string | null;
        onboarding_completed: number;
        created_at: string;
      }>();

    if (!row) return null;
    return {
      id: row.id,
      username: row.username,
      firstName: row.first_name,
      lastName: row.last_name,
      email: row.email,
      avatarUrl: row.avatar_url,
      onboardingCompleted: row.onboarding_completed === 1,
      createdAt: row.created_at,
    };
  }

  async isUsernameAvailable(username: string, excludeUserId?: string): Promise<boolean> {
    const row = excludeUserId
      ? await this.db
          .prepare(
            `SELECT id FROM users WHERE LOWER(username) = LOWER(?) AND id != ? LIMIT 1`
          )
          .bind(username, excludeUserId)
          .first<{ id: string }>()
      : await this.db
          .prepare(`SELECT id FROM users WHERE LOWER(username) = LOWER(?) LIMIT 1`)
          .bind(username)
          .first<{ id: string }>();
    return !row;
  }

  async updateUserProfile(
    userId: string,
    input: { firstName: string; lastName: string; username: string }
  ): Promise<AuthUser | null> {
    const now = new Date().toISOString();
    await this.db
      .prepare(
        `UPDATE users
         SET first_name = ?,
             last_name = ?,
             username = ?,
             updated_at = ?
         WHERE id = ?`
      )
      .bind(input.firstName, input.lastName, input.username, now, userId)
      .run();

    return this.findUserById(userId);
  }

  async completeOnboarding(userId: string): Promise<AuthUser | null> {
    const profileCount = await this.db
      .prepare('SELECT COUNT(*) as cnt FROM connected_profiles WHERE user_id = ?')
      .bind(userId)
      .first<{ cnt: number }>();

    const userRow = await this.db
      .prepare('SELECT first_name, last_name FROM users WHERE id = ? LIMIT 1')
      .bind(userId)
      .first<{ first_name: string | null; last_name: string | null }>();

    if (
      !userRow?.first_name ||
      !userRow?.last_name ||
      !profileCount ||
      profileCount.cnt < 1
    ) {
      return null;
    }

    const now = new Date().toISOString();
    await this.db
      .prepare(
        `UPDATE users SET onboarding_completed = 1, updated_at = ? WHERE id = ?`
      )
      .bind(now, userId)
      .run();

    return this.findUserById(userId);
  }

  private async deriveUniqueUsername(email?: string | null, name?: string | null): Promise<string> {
    const emailLocal = email ? (email.split('@')[0] ?? '') : '';
    const rawBase = (emailLocal || name || 'bakacoder')
      .toLowerCase()
      .replace(/[^a-z0-9._-]/g, '')
      .slice(0, 24);
    const base = rawBase.length >= 3 ? rawBase : `coder${rawBase}`;

    const existing = await this.findUserByUsername(base);
    if (!existing) return base;

    for (let i = 0; i < 8; i++) {
      const suffix = Math.floor(100 + Math.random() * 900);
      const candidate = `${base.slice(0, 26)}${suffix}`;
      if (!(await this.findUserByUsername(candidate))) {
        return candidate;
      }
    }
    return `coder_${crypto.randomUUID().slice(0, 8)}`;
  }

  async upsertGoogleUser(input: {
    googleSub: string;
    email?: string | null;
    name?: string | null;
    firstName?: string | null;
    lastName?: string | null;
    avatarUrl?: string | null;
  }): Promise<{ user: AuthUser; isNewUser: boolean }> {
    const existing = await this.db
      .prepare(
        `SELECT id, username, first_name, last_name, email, avatar_url, onboarding_completed, created_at
         FROM users
         WHERE google_sub = ?
         LIMIT 1`
      )
      .bind(input.googleSub)
      .first<{
        id: string;
        username: string;
        first_name: string | null;
        last_name: string | null;
        email: string | null;
        avatar_url: string | null;
        onboarding_completed: number;
        created_at: string;
      }>();

    const now = new Date().toISOString();

    if (existing) {
      await this.db
        .prepare(
          `UPDATE users
           SET email = COALESCE(?, email),
               avatar_url = COALESCE(?, avatar_url),
               updated_at = ?
           WHERE id = ?`
        )
        .bind(input.email ?? null, input.avatarUrl ?? null, now, existing.id)
        .run();

      return {
        isNewUser: existing.onboarding_completed !== 1,
        user: {
          id: existing.id,
          username: existing.username,
          firstName: existing.first_name,
          lastName: existing.last_name,
          email: input.email ?? existing.email,
          avatarUrl: input.avatarUrl ?? existing.avatar_url,
          onboardingCompleted: existing.onboarding_completed === 1,
          createdAt: existing.created_at,
        },
      };
    }

    const id = `usr-${crypto.randomUUID()}`;
    const username = await this.deriveUniqueUsername(input.email, input.name);

    await this.db.batch([
      this.db
        .prepare(
          `INSERT INTO users (
            id, username, first_name, last_name, password_hash, password_salt,
            google_sub, email, avatar_url, onboarding_completed, created_at, updated_at
          ) VALUES (?, ?, ?, ?, '', '', ?, ?, ?, 0, ?, ?)`
        )
        .bind(
          id,
          username,
          input.firstName ?? null,
          input.lastName ?? null,
          input.googleSub,
          input.email ?? null,
          input.avatarUrl ?? null,
          now,
          now
        ),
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

    return {
      isNewUser: true,
      user: {
        id,
        username,
        firstName: input.firstName ?? null,
        lastName: input.lastName ?? null,
        email: input.email ?? null,
        avatarUrl: input.avatarUrl ?? null,
        onboardingCompleted: false,
        createdAt: now,
      },
    };
  }

  async saveOAuthState(
    state: string,
    codeVerifier: string,
    redirectOrigin: string,
    ttlSeconds = 600
  ): Promise<void> {
    const now = new Date();
    const expires = new Date(now.getTime() + ttlSeconds * 1000);
    await this.db
      .prepare(
        `INSERT INTO oauth_states (state, code_verifier, redirect_origin, expires_at, created_at)
         VALUES (?, ?, ?, ?, ?)`
      )
      .bind(state, codeVerifier, redirectOrigin, expires.toISOString(), now.toISOString())
      .run();
  }

  async consumeOAuthState(state: string): Promise<OAuthStateRow | null> {
    const row = await this.db
      .prepare(
        `SELECT state, code_verifier, redirect_origin, expires_at
         FROM oauth_states
         WHERE state = ?
         LIMIT 1`
      )
      .bind(state)
      .first<OAuthStateRow>();

    await this.db.prepare('DELETE FROM oauth_states WHERE state = ?').bind(state).run();

    if (!row || row.expires_at <= new Date().toISOString()) {
      return null;
    }
    return row;
  }

  async createOAuthTicket(
    code: string,
    userId: string,
    isNewUser: boolean,
    ttlSeconds = 120
  ): Promise<void> {
    const now = new Date();
    const expires = new Date(now.getTime() + ttlSeconds * 1000);
    await this.db
      .prepare(
        `INSERT INTO oauth_tickets (code, user_id, is_new_user, expires_at, created_at)
         VALUES (?, ?, ?, ?, ?)`
      )
      .bind(code, userId, isNewUser ? 1 : 0, expires.toISOString(), now.toISOString())
      .run();
  }

  async consumeOAuthTicket(
    code: string
  ): Promise<{ userId: string; isNewUser: boolean } | null> {
    const row = await this.db
      .prepare(
        `SELECT code, user_id, is_new_user, expires_at
         FROM oauth_tickets
         WHERE code = ?
         LIMIT 1`
      )
      .bind(code)
      .first<OAuthTicketRow>();

    await this.db.prepare('DELETE FROM oauth_tickets WHERE code = ?').bind(code).run();

    if (!row || row.expires_at <= new Date().toISOString()) {
      return null;
    }
    return {
      userId: row.user_id,
      isNewUser: row.is_new_user === 1,
    };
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
        `SELECT u.id, u.username, u.first_name, u.last_name, u.email, u.avatar_url, u.onboarding_completed, u.created_at
         FROM sessions s
         INNER JOIN users u ON u.id = s.user_id
         WHERE s.token_hash = ? AND s.expires_at > ?
         LIMIT 1`
      )
      .bind(tokenHash, nowIso)
      .first<{
        id: string;
        username: string;
        first_name: string | null;
        last_name: string | null;
        email: string | null;
        avatar_url: string | null;
        onboarding_completed: number;
        created_at: string;
      }>();

    if (!row) return null;
    return {
      id: row.id,
      username: row.username,
      firstName: row.first_name,
      lastName: row.last_name,
      email: row.email,
      avatarUrl: row.avatar_url,
      onboardingCompleted: row.onboarding_completed === 1,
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

  async deleteUserAccount(userId: string): Promise<void> {
    await this.db.batch([
      this.db
        .prepare(
          `DELETE FROM sync_logs
           WHERE connected_profile_id IN (
             SELECT id FROM connected_profiles WHERE user_id = ?
           )`
        )
        .bind(userId),
      this.db
        .prepare(
          `DELETE FROM platform_statistics
           WHERE connected_profile_id IN (
             SELECT id FROM connected_profiles WHERE user_id = ?
           )`
        )
        .bind(userId),
      this.db
        .prepare('DELETE FROM connected_profiles WHERE user_id = ?')
        .bind(userId),
      this.db
        .prepare('DELETE FROM user_preferences WHERE user_id = ?')
        .bind(userId),
      this.db.prepare('DELETE FROM sessions WHERE user_id = ?').bind(userId),
      this.db
        .prepare('DELETE FROM oauth_tickets WHERE user_id = ?')
        .bind(userId),
      this.db
        .prepare('DELETE FROM sheet_progress WHERE user_id = ?')
        .bind(userId),
      this.db.prepare('DELETE FROM users WHERE id = ?').bind(userId),
    ]);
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
