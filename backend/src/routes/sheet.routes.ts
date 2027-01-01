import { Hono } from 'hono';
import {
  PRACTICE_SHEETS,
  ToggleSheetProgressSchema,
  type PracticeSheetWithProgress,
  type SheetProblemWithStatus,
} from '@bakacodes/shared';
import type { Env } from '../types/env.js';
import { ProfileRepository } from '../database/repositories/profile.repository.js';
import { requireAuth, type AppVariables } from '../middleware/auth-guard.js';
import { fail, ok } from '../utils/response.js';

export const sheetRoutes = new Hono<{ Bindings: Env; Variables: AppVariables }>();

sheetRoutes.use('*', requireAuth);

sheetRoutes.get('/', async (c) => {
  const user = c.get('user');
  const profileRepo = new ProfileRepository(c.env.DB);
  const profiles = await profileRepo.listProfiles(user.id);

  const autoSolvedIds = new Set<string>();
  const autoSolvedTitles = new Set<string>();

  for (const profile of profiles) {
    for (const act of profile.recentActivity) {
      const verdict = act.verdict.toUpperCase();
      if (verdict !== 'OK' && verdict !== 'AC') continue;
      if (act.problemId) {
        autoSolvedIds.add(`${profile.platformId}:${act.problemId.toLowerCase()}`);
      }
      if (act.problemTitle) {
        autoSolvedTitles.add(
          `${profile.platformId}:${act.problemTitle.toLowerCase().trim()}`
        );
      }
    }
  }

  const manualRows = await c.env.DB
    .prepare('SELECT sheet_id, problem_key FROM sheet_progress WHERE user_id = ?')
    .bind(user.id)
    .all<{ sheet_id: string; problem_key: string }>();

  const manualSet = new Set<string>(
    (manualRows.results ?? []).map((r) => `${r.sheet_id}:${r.problem_key}`)
  );

  const sheets: PracticeSheetWithProgress[] = PRACTICE_SHEETS.map((sheet) => {
    let totalCount = 0;
    let completedCount = 0;
    let autoCompletedCount = 0;
    let manualCompletedCount = 0;
    let nextProblem: SheetProblemWithStatus | null = null;

    const topics = sheet.topics.map((topic) => {
      let topicCompleted = 0;

      const problems: SheetProblemWithStatus[] = topic.problems.map((prob) => {
        totalCount += 1;
        const isAuto =
          autoSolvedIds.has(
            `${prob.platformId}:${prob.externalId.toLowerCase()}`
          ) ||
          autoSolvedTitles.has(
            `${prob.platformId}:${prob.title.toLowerCase().trim()}`
          );
        const isManual = manualSet.has(`${sheet.id}:${prob.key}`);
        const completed = isAuto || isManual;
        const completionSource = isAuto ? 'auto' : isManual ? 'manual' : null;

        if (completed) {
          completedCount += 1;
          topicCompleted += 1;
          if (isAuto) autoCompletedCount += 1;
          else manualCompletedCount += 1;
        }

        const item: SheetProblemWithStatus = {
          ...prob,
          topicId: topic.id,
          topicTitle: topic.title,
          completed,
          completionSource,
        };

        if (!completed && !nextProblem) {
          nextProblem = item;
        }

        return item;
      });

      return {
        id: topic.id,
        title: topic.title,
        totalCount: problems.length,
        completedCount: topicCompleted,
        problems,
      };
    });

    return {
      id: sheet.id,
      name: sheet.name,
      author: sheet.author,
      description: sheet.description,
      platforms: sheet.platforms,
      totalCount,
      completedCount,
      autoCompletedCount,
      manualCompletedCount,
      nextProblem,
      topics,
    };
  });

  return ok(c, { sheets });
});

sheetRoutes.post('/progress', async (c) => {
  let body: unknown;
  try {
    body = await c.req.json();
  } catch {
    return fail(c, 'INVALID_JSON', 'Request body must be valid JSON.', 400);
  }

  const parsed = ToggleSheetProgressSchema.safeParse(body);
  if (!parsed.success) {
    return fail(
      c,
      'VALIDATION_ERROR',
      parsed.error.issues[0]?.message ?? 'Invalid sheet progress payload.',
      400
    );
  }

  const user = c.get('user');
  const { sheetId, problemKey, completed } = parsed.data;

  if (completed) {
    const now = new Date().toISOString();
    await c.env.DB
      .prepare(
        `INSERT INTO sheet_progress (user_id, sheet_id, problem_key, completed_at)
         VALUES (?, ?, ?, ?)
         ON CONFLICT(user_id, sheet_id, problem_key) DO UPDATE SET
           completed_at = excluded.completed_at`
      )
      .bind(user.id, sheetId, problemKey, now)
      .run();
  } else {
    await c.env.DB
      .prepare(
        'DELETE FROM sheet_progress WHERE user_id = ? AND sheet_id = ? AND problem_key = ?'
      )
      .bind(user.id, sheetId, problemKey)
      .run();
  }

  return ok(c, { sheetId, problemKey, completed });
});
