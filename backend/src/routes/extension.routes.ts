import { Hono } from 'hono';
import {
  buildPlatformProfileUrl,
  ExtensionSyncSchema,
  PRACTICE_SHEETS,
} from '@bakacodes/shared';
import type { NormalizedProfileSnapshot } from '../integrations/base/adapter.js';
import type { Env } from '../types/env.js';
import { ProfileRepository } from '../database/repositories/profile.repository.js';
import { requireAuth, type AppVariables } from '../middleware/auth-guard.js';
import { fail, ok } from '../utils/response.js';

export const extensionRoutes = new Hono<{ Bindings: Env; Variables: AppVariables }>();

extensionRoutes.use('*', requireAuth);

extensionRoutes.post('/sync', async (c) => {
  let body: unknown;
  try {
    body = await c.req.json();
  } catch {
    return fail(c, 'INVALID_JSON', 'Request body must be valid JSON.', 400);
  }

  const parsed = ExtensionSyncSchema.safeParse(body);
  if (!parsed.success) {
    return fail(
      c,
      'VALIDATION_ERROR',
      parsed.error.issues[0]?.message ?? 'Invalid extension sync payload.',
      400
    );
  }

  const user = c.get('user');
  const data = parsed.data;
  const repo = new ProfileRepository(c.env.DB);
  const profiles = await repo.listProfiles(user.id);

  let profileUpdated = false;
  const isBrowserOnlyPlatform =
    data.platformId === 'codechef' ||
    data.platformId === 'geeksforgeeks' ||
    data.platformId === 'hackerrank';

  if (
    isBrowserOnlyPlatform &&
    (data.username || data.solvedCount !== undefined || data.rating !== undefined)
  ) {
    const existing =
      (data.username
        ? profiles.find(
            (p) =>
              p.platformId === data.platformId &&
              p.username.toLowerCase() === data.username!.toLowerCase()
          )
        : undefined) ?? profiles.find((p) => p.platformId === data.platformId);

    const resolvedUsername = data.username ?? existing?.username;
    if (resolvedUsername) {
      const profileId = existing?.id ?? `prof-${crypto.randomUUID()}`;
      const snapshot: NormalizedProfileSnapshot = {
        platformId: data.platformId,
        username: resolvedUsername,
        displayName: existing?.displayName ?? resolvedUsername,
        profileUrl:
          existing?.profileUrl ??
          buildPlatformProfileUrl(data.platformId, resolvedUsername),
        avatarUrl: existing?.avatarUrl ?? null,
        rating: data.rating ?? existing?.statistics?.rating ?? null,
        maxRating: data.maxRating ?? existing?.statistics?.maxRating ?? null,
        rankLabel: data.rankLabel ?? existing?.statistics?.rankLabel ?? null,
        solvedCount: data.solvedCount ?? existing?.statistics?.solvedCount ?? null,
        easySolved: existing?.statistics?.easySolved ?? null,
        mediumSolved: existing?.statistics?.mediumSolved ?? null,
        hardSolved: existing?.statistics?.hardSolved ?? null,
        submissionCount: existing?.statistics?.submissionCount ?? null,
        contestCount: existing?.statistics?.contestCount ?? null,
        ratingHistory: existing?.ratingHistory ?? [],
        recentActivity: existing?.recentActivity ?? [],
        fetchedAt: new Date().toISOString(),
      };

      await repo.upsertProfileWithSnapshot(profileId, user.id, snapshot, false);
      profileUpdated = true;
    }
  }

  // Match solved problems against all curated sheets
  const extIdSet = new Set<string>();
  const titleSet = new Set<string>();
  const slugSet = new Set<string>();

  for (const item of data.solvedProblems) {
    if (item.externalId) extIdSet.add(item.externalId.toLowerCase());
    if (item.title) titleSet.add(item.title.toLowerCase().trim());
    if (item.slug) slugSet.add(item.slug.toLowerCase().trim());
  }

  const matchedEntries: Array<{ sheetId: string; problemKey: string }> = [];
  const matchedTitles = new Set<string>();

  if (extIdSet.size > 0 || titleSet.size > 0 || slugSet.size > 0) {
    for (const sheet of PRACTICE_SHEETS) {
      for (const topic of sheet.topics) {
        for (const prob of topic.problems) {
          if (prob.platformId !== data.platformId) continue;

          const slug = prob.url.match(/\/problems\/([^/]+)/i)?.[1]?.toLowerCase();
          const matched =
            extIdSet.has(prob.externalId.toLowerCase()) ||
            titleSet.has(prob.title.toLowerCase().trim()) ||
            Boolean(slug && slugSet.has(slug));

          if (matched) {
            matchedEntries.push({ sheetId: sheet.id, problemKey: prob.key });
            matchedTitles.add(prob.title);
          }
        }
      }
    }
  }

  if (matchedEntries.length > 0) {
    const now = new Date().toISOString();
    const statements = matchedEntries.map((entry) =>
      c.env.DB
        .prepare(
          `INSERT INTO sheet_progress (user_id, sheet_id, problem_key, completed_at)
           VALUES (?, ?, ?, ?)
           ON CONFLICT(user_id, sheet_id, problem_key) DO UPDATE SET
             completed_at = excluded.completed_at`
        )
        .bind(user.id, entry.sheetId, entry.problemKey, now)
    );

    for (let i = 0; i < statements.length; i += 50) {
      await c.env.DB.batch(statements.slice(i, i + 50));
    }
  }

  return ok(c, {
    platformId: data.platformId,
    profileUpdated,
    matchedProblemsCount: matchedTitles.size,
    updatedSheetEntries: matchedEntries.length,
  });
});
