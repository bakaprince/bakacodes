import { Hono } from 'hono';
import {
  buildPlatformProfileUrl,
  ConnectProfileSchema,
  extractPlatformHandle,
  PLATFORM_REGISTRY,
  PlatformIdSchema,
} from '@bakacodes/shared';
import type { Env } from '../types/env.js';
import { ProfileRepository } from '../database/repositories/profile.repository.js';
import { getPlatformAdapter } from '../integrations/manager.js';
import { PlatformAdapterError } from '../integrations/base/adapter.js';
import { fail, ok } from '../utils/response.js';
import { requireAuth, type AppVariables } from '../middleware/auth-guard.js';

export const profileRoutes = new Hono<{ Bindings: Env; Variables: AppVariables }>();

profileRoutes.use('*', requireAuth);

profileRoutes.get('/', async (c) => {
  const user = c.get('user');
  const repo = new ProfileRepository(c.env.DB);
  const profiles = await repo.listProfiles(user.id);
  return ok(c, { profiles });
});

profileRoutes.get('/validate', async (c) => {
  const platformParsed = PlatformIdSchema.safeParse(c.req.query('platformId'));
  const rawInput = c.req.query('input') ?? '';

  if (!platformParsed.success) {
    return fail(c, 'VALIDATION_ERROR', 'Unsupported platform.', 400);
  }

  const platformId = platformParsed.data;
  const extracted = extractPlatformHandle(platformId, rawInput);
  if (!extracted.handle) {
    return ok(c, {
      valid: false,
      error: extracted.error ?? 'Invalid username or profile URL.',
    });
  }

  const handle = extracted.handle;
  const platformDef = PLATFORM_REGISTRY[platformId];

  if (!platformDef.supported && platformDef.linkOnly) {
    return ok(c, {
      valid: true,
      handle,
      profileUrl: buildPlatformProfileUrl(platformId, handle),
      linkOnly: true,
    });
  }

  try {
    const adapter = getPlatformAdapter(platformId);
    const snapshot = await adapter.fetchProfileSnapshot(handle);
    return ok(c, {
      valid: true,
      handle: snapshot.username,
      displayName: snapshot.displayName,
      profileUrl: snapshot.profileUrl,
    });
  } catch (err) {
    const message =
      err instanceof PlatformAdapterError
        ? err.message
        : 'Could not verify this profile right now.';
    return ok(c, {
      valid: false,
      handle,
      error: message,
    });
  }
});

profileRoutes.post('/', async (c) => {
  let body: unknown;
  try {
    body = await c.req.json();
  } catch {
    return fail(c, 'INVALID_JSON', 'Request body must be valid JSON.', 400);
  }

  const parsed = ConnectProfileSchema.safeParse(body);
  if (!parsed.success) {
    const firstIssue = parsed.error.issues[0]?.message ?? 'Invalid profile input.';
    return fail(c, 'VALIDATION_ERROR', firstIssue, 400);
  }

  const user = c.get('user');
  const { platformId, username: rawUsername } = parsed.data;
  const extracted = extractPlatformHandle(platformId, rawUsername);
  if (!extracted.handle) {
    return fail(
      c,
      'VALIDATION_ERROR',
      extracted.error ?? 'Invalid username or profile URL.',
      400
    );
  }
  const username = extracted.handle;
  const repo = new ProfileRepository(c.env.DB);

  const existing = await repo.findByPlatformAndUsername(user.id, platformId, username);
  if (existing) {
    return fail(
      c,
      'PROFILE_ALREADY_CONNECTED',
      `Profile "${username}" on ${platformId} is already connected.`,
      409
    );
  }

  const platformDef = PLATFORM_REGISTRY[platformId];
  const id = `prof-${crypto.randomUUID()}`;

  if (!platformDef.supported && platformDef.linkOnly) {
    const profileUrl = buildPlatformProfileUrl(platformId, username);
    const profile = await repo.createLinkedProfile(
      id,
      user.id,
      platformId,
      username,
      profileUrl
    );
    return ok(c, { profile }, 201);
  }

  try {
    const adapter = getPlatformAdapter(platformId);
    const snapshot = await adapter.fetchProfileSnapshot(username);
    const profile = await repo.upsertProfileWithSnapshot(id, user.id, snapshot, false);
    return ok(c, { profile }, 201);
  } catch (err) {
    if (err instanceof PlatformAdapterError) {
      return fail(
        c,
        err.code,
        err.message,
        err.statusCode as 400 | 404 | 429 | 502 | 504
      );
    }
    return fail(c, 'SYNC_FAILED', 'Unable to validate and connect profile.', 500);
  }
});

profileRoutes.post('/:id/sync', async (c) => {
  const id = c.req.param('id');
  if (!id) {
    return fail(c, 'VALIDATION_ERROR', 'Profile ID is required.', 400);
  }
  const user = c.get('user');
  const repo = new ProfileRepository(c.env.DB);
  const existing = await repo.getProfileById(id, user.id);

  if (!existing) {
    return fail(c, 'PROFILE_NOT_FOUND', 'Connected profile not found.', 404);
  }

  const platformDef = PLATFORM_REGISTRY[existing.platformId];
  if (existing.connectionStatus === 'linked' || !platformDef.supported) {
    return fail(
      c,
      'LINK_ONLY_PLATFORM',
      `${platformDef.name} is saved as a linked profile only; live API sync is unsupported.`,
      400
    );
  }

  try {
    const adapter = getPlatformAdapter(existing.platformId);
    const snapshot = await adapter.fetchProfileSnapshot(existing.username);
    const updated = await repo.upsertProfileWithSnapshot(
      id,
      user.id,
      snapshot,
      existing.isDemo
    );
    return ok(c, { profile: updated });
  } catch (err) {
    if (err instanceof PlatformAdapterError) {
      await repo.markSyncError(id, user.id, err.code, err.message);
      return fail(
        c,
        err.code,
        err.message,
        err.statusCode as 400 | 404 | 429 | 502 | 504
      );
    }
    await repo.markSyncError(
      id,
      user.id,
      'SYNC_FAILED',
      'Unexpected synchronization error.'
    );
    return fail(c, 'SYNC_FAILED', 'Unable to synchronize profile.', 500);
  }
});

profileRoutes.delete('/:id', async (c) => {
  const id = c.req.param('id');
  if (!id) {
    return fail(c, 'VALIDATION_ERROR', 'Profile ID is required.', 400);
  }
  const user = c.get('user');
  const repo = new ProfileRepository(c.env.DB);
  const deleted = await repo.deleteProfile(id, user.id);

  if (!deleted) {
    return fail(c, 'PROFILE_NOT_FOUND', 'Connected profile not found.', 404);
  }

  return ok(c, { deletedId: id });
});
