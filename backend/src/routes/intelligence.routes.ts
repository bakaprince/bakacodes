import { Hono } from 'hono';
import { SEED_PROBLEMS } from '@bakacodes/shared';
import type { Env } from '../types/env.js';
import { ProfileRepository } from '../database/repositories/profile.repository.js';
import { generateRecommendations } from '../intelligence/recommendations/recommendation.engine.js';
import { buildAnalyticsOverview } from '../intelligence/analytics/analytics.engine.js';
import { ok } from '../utils/response.js';

export const intelligenceRoutes = new Hono<{ Bindings: Env }>();

intelligenceRoutes.get('/recommendations', async (c) => {
  const repo = new ProfileRepository(c.env.DB);
  const profiles = await repo.listProfiles();
  const recommendations = generateRecommendations(profiles, SEED_PROBLEMS, 8);

  return ok(c, {
    hasConnectedProfiles: profiles.length > 0,
    recommendations,
    methodology:
      'Deterministic rule-based recommendations derived from verified solved counts, recent accepted activity, topic coverage, and difficulty progression.',
  });
});

intelligenceRoutes.get('/analytics/overview', async (c) => {
  const repo = new ProfileRepository(c.env.DB);
  const profiles = await repo.listProfiles();
  const overview = buildAnalyticsOverview(profiles);
  return ok(c, overview);
});
