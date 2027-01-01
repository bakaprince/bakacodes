import { Hono } from 'hono';
import { SEED_PROBLEMS } from '@bakacodes/shared';
import type { Env } from '../types/env.js';
import { ProfileRepository } from '../database/repositories/profile.repository.js';
import { generateRecommendations } from '../intelligence/recommendations/recommendation.engine.js';
import { buildAnalyticsOverview } from '../intelligence/analytics/analytics.engine.js';
import { extractUserSolvedState } from '../intelligence/solved-state.js';
import { requireAuth, type AppVariables } from '../middleware/auth-guard.js';
import { ok } from '../utils/response.js';

export const intelligenceRoutes = new Hono<{ Bindings: Env; Variables: AppVariables }>();

intelligenceRoutes.use('*', requireAuth);

intelligenceRoutes.get('/recommendations', async (c) => {
  const user = c.get('user');
  const repo = new ProfileRepository(c.env.DB);
  const profiles = await repo.listProfiles(user.id);
  const connectedPlatforms = new Set(profiles.map((p) => p.platformId));
  const scopedCatalog =
    connectedPlatforms.size > 0
      ? SEED_PROBLEMS.filter((p) => connectedPlatforms.has(p.platformId))
      : SEED_PROBLEMS;
  const solvedState = extractUserSolvedState(profiles, scopedCatalog);
  const recommendations = generateRecommendations(profiles, scopedCatalog, 8);

  return ok(c, {
    hasConnectedProfiles: profiles.length > 0,
    userLevel: solvedState.level,
    recommendations,
    revisionProblems: solvedState.revisionProblems,
    solvedCatalogProblems: solvedState.solvedCatalogProblems,
    methodology:
      'Deterministic level-calibrated recommendations excluding all already-solved problems; Revision surfaces solved problems separately.',
  });
});

intelligenceRoutes.get('/analytics/overview', async (c) => {
  const user = c.get('user');
  const repo = new ProfileRepository(c.env.DB);
  const profiles = await repo.listProfiles(user.id);
  const overview = buildAnalyticsOverview(profiles);
  return ok(c, overview);
});
