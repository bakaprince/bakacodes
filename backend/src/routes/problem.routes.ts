import { Hono } from 'hono';
import { ProblemFilterSchema, SEED_PROBLEMS, type DifficultyBand } from '@bakacodes/shared';
import type { Env } from '../types/env.js';
import { findSimilarProblems } from '../intelligence/similarity/similarity.engine.js';
import { fail, ok } from '../utils/response.js';

export const problemRoutes = new Hono<{ Bindings: Env }>();

const DIFFICULTY_ORDER: Record<DifficultyBand, number> = {
  easy: 1,
  medium: 2,
  hard: 3,
};

problemRoutes.get('/', (c) => {
  const rawQuery = c.req.query();
  const parsed = ProblemFilterSchema.safeParse(rawQuery);
  if (!parsed.success) {
    return fail(
      c,
      'VALIDATION_ERROR',
      parsed.error.issues[0]?.message ?? 'Invalid problem filter parameters.',
      400
    );
  }

  const {
    search,
    platform,
    platforms,
    difficulty,
    topic,
    dataStructure,
    excludeIds,
    sort,
    page,
    limit,
  } = parsed.data;

  let filtered = [...SEED_PROBLEMS];

  if (platforms) {
    const allowedSet = new Set(
      platforms
        .split(',')
        .map((id) => id.trim())
        .filter(Boolean)
    );
    if (allowedSet.size > 0) {
      filtered = filtered.filter((p) => allowedSet.has(p.platformId));
    }
  }

  if (excludeIds) {
    const excludedSet = new Set(
      excludeIds
        .split(',')
        .map((id) => id.trim())
        .filter(Boolean)
    );
    if (excludedSet.size > 0) {
      filtered = filtered.filter((p) => !excludedSet.has(p.id));
    }
  }

  if (platform) {
    filtered = filtered.filter((p) => p.platformId === platform);
  }
  if (difficulty) {
    filtered = filtered.filter((p) => p.difficulty === difficulty);
  }
  if (topic) {
    const tLower = topic.toLowerCase();
    filtered = filtered.filter((p) =>
      p.topics.some((t) => t.toLowerCase() === tLower)
    );
  }
  if (dataStructure) {
    const dsLower = dataStructure.toLowerCase();
    filtered = filtered.filter((p) =>
      p.dataStructures.some((d) => d.toLowerCase() === dsLower)
    );
  }
  if (search) {
    const q = search.toLowerCase();
    filtered = filtered.filter(
      (p) =>
        p.title.toLowerCase().includes(q) ||
        p.externalProblemId.toLowerCase().includes(q) ||
        p.topics.some((t) => t.toLowerCase().includes(q)) ||
        p.algorithms.some((a) => a.toLowerCase().includes(q))
    );
  }

  if (sort === 'title') {
    filtered.sort((a, b) => a.title.localeCompare(b.title));
  } else if (sort === 'difficulty') {
    filtered.sort((a, b) => DIFFICULTY_ORDER[a.difficulty] - DIFFICULTY_ORDER[b.difficulty]);
  } else if (sort === 'rating_asc') {
    filtered.sort((a, b) => (a.platformRating ?? 99999) - (b.platformRating ?? 99999));
  } else if (sort === 'rating_desc') {
    filtered.sort((a, b) => (b.platformRating ?? -1) - (a.platformRating ?? -1));
  }

  const total = filtered.length;
  const totalPages = Math.max(1, Math.ceil(total / limit));
  const safePage = Math.min(page, totalPages);
  const start = (safePage - 1) * limit;
  const items = filtered.slice(start, start + limit);

  const allTopics = Array.from(new Set(SEED_PROBLEMS.flatMap((p) => p.topics))).sort();
  const allDataStructures = Array.from(
    new Set(SEED_PROBLEMS.flatMap((p) => p.dataStructures))
  ).sort();

  return ok(c, {
    problems: items,
    pagination: {
      page: safePage,
      limit,
      total,
      totalPages,
    },
    facets: {
      topics: allTopics,
      dataStructures: allDataStructures,
    },
  });
});

problemRoutes.get('/similar/:id', (c) => {
  const id = c.req.param('id');
  const source = SEED_PROBLEMS.find((p) => p.id === id);

  if (!source) {
    return fail(c, 'PROBLEM_NOT_FOUND', 'Problem not found in catalog.', 404);
  }

  const matches = findSimilarProblems(source, SEED_PROBLEMS, 6);
  return ok(c, {
    source,
    matches,
    methodology:
      'Deterministic multi-factor similarity (algorithms 30%, techniques 25%, data structures 15%, topics 15%, difficulty 8%, complexity 7%).',
  });
});
