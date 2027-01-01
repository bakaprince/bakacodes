import { Hono } from 'hono';
import { AuthCredentialsSchema, UpdatePreferencesSchema } from '@bakacodes/shared';
import type { Env } from '../types/env.js';
import { AuthRepository } from '../database/repositories/auth.repository.js';
import { hashPassword, verifyPassword } from '../modules/auth/crypto.js';
import { requireAuth, type AppVariables } from '../middleware/auth-guard.js';
import { fail, ok } from '../utils/response.js';

export const authRoutes = new Hono<{ Bindings: Env; Variables: AppVariables }>();

authRoutes.post('/signup', async (c) => {
  let body: unknown;
  try {
    body = await c.req.json();
  } catch {
    return fail(c, 'INVALID_JSON', 'Request body must be valid JSON.', 400);
  }

  const parsed = AuthCredentialsSchema.safeParse(body);
  if (!parsed.success) {
    return fail(
      c,
      'VALIDATION_ERROR',
      parsed.error.issues[0]?.message ?? 'Invalid signup credentials.',
      400
    );
  }

  const { username, password } = parsed.data;
  const repo = new AuthRepository(c.env.DB);

  const existing = await repo.findUserByUsername(username);
  if (existing) {
    return fail(
      c,
      'USERNAME_TAKEN',
      `Username "${username}" is already registered.`,
      409
    );
  }

  const { hash, salt } = await hashPassword(password);
  const user = await repo.createUser(username, hash, salt);
  const token = await repo.createSession(user.id);
  const preferences = await repo.getPreferences(user.id);

  return ok(c, { user, token, preferences }, 201);
});

authRoutes.post('/login', async (c) => {
  let body: unknown;
  try {
    body = await c.req.json();
  } catch {
    return fail(c, 'INVALID_JSON', 'Request body must be valid JSON.', 400);
  }

  const parsed = AuthCredentialsSchema.safeParse(body);
  if (!parsed.success) {
    return fail(
      c,
      'VALIDATION_ERROR',
      parsed.error.issues[0]?.message ?? 'Invalid login credentials.',
      400
    );
  }

  const { username, password } = parsed.data;
  const repo = new AuthRepository(c.env.DB);
  const userRow = await repo.findUserByUsername(username);

  if (!userRow) {
    return fail(c, 'INVALID_CREDENTIALS', 'Invalid username or password.', 401);
  }

  const valid = await verifyPassword(
    password,
    userRow.password_hash,
    userRow.password_salt
  );
  if (!valid) {
    return fail(c, 'INVALID_CREDENTIALS', 'Invalid username or password.', 401);
  }

  const token = await repo.createSession(userRow.id);
  const preferences = await repo.getPreferences(userRow.id);

  return ok(c, {
    user: {
      id: userRow.id,
      username: userRow.username,
      createdAt: userRow.created_at,
    },
    token,
    preferences,
  });
});

authRoutes.post('/logout', async (c) => {
  const authHeader = c.req.header('Authorization') ?? '';
  if (authHeader.startsWith('Bearer ')) {
    const token = authHeader.slice(7).trim();
    if (token) {
      const repo = new AuthRepository(c.env.DB);
      await repo.deleteSessionByToken(token);
    }
  }
  return ok(c, { loggedOut: true });
});

authRoutes.get('/me', requireAuth, async (c) => {
  const user = c.get('user');
  const repo = new AuthRepository(c.env.DB);
  const preferences = await repo.getPreferences(user.id);
  return ok(c, { user, preferences });
});

authRoutes.patch('/preferences', requireAuth, async (c) => {
  let body: unknown;
  try {
    body = await c.req.json();
  } catch {
    return fail(c, 'INVALID_JSON', 'Request body must be valid JSON.', 400);
  }

  const parsed = UpdatePreferencesSchema.safeParse(body);
  if (!parsed.success) {
    return fail(
      c,
      'VALIDATION_ERROR',
      parsed.error.issues[0]?.message ?? 'Invalid preferences payload.',
      400
    );
  }

  const user = c.get('user');
  const repo = new AuthRepository(c.env.DB);
  const preferences = await repo.updatePreferences(user.id, parsed.data);
  return ok(c, { preferences });
});
