import type {
  ConnectedProfile,
  ProblemRecord,
  RevisionProblemItem,
  UserPracticeLevel,
} from '@bakacodes/shared';

function normalize(value: string): string {
  return value.trim().toLowerCase();
}

function extractLeetCodeSlug(url: string): string | null {
  const match = url.match(/leetcode\.com\/problems\/([^/]+)/i);
  return match?.[1] ? normalize(match[1]) : null;
}

export interface UserSolvedState {
  level: UserPracticeLevel;
  totalSolved: number;
  highestRating: number | null;
  solvedCatalogIds: Set<string>;
  solvedCatalogProblems: ProblemRecord[];
  revisionProblems: RevisionProblemItem[];
  topicCounts: Map<string, number>;
}

export function extractUserSolvedState(
  profiles: ConnectedProfile[],
  catalog: ProblemRecord[]
): UserSolvedState {
  const solvedTitleSet = new Set<string>();
  const solvedKeySet = new Set<string>();
  const topicCounts = new Map<string, number>();
  const revisionMap = new Map<string, RevisionProblemItem>();

  let totalSolved = 0;
  let highestRating: number | null = null;

  for (const profile of profiles) {
    if (profile.statistics?.solvedCount) {
      totalSolved += profile.statistics.solvedCount;
    }
    if (
      profile.statistics?.rating !== null &&
      profile.statistics?.rating !== undefined
    ) {
      if (highestRating === null || profile.statistics.rating > highestRating) {
        highestRating = profile.statistics.rating;
      }
    }

    for (const act of profile.recentActivity) {
      const verdict = act.verdict.toUpperCase();
      if (verdict !== 'OK' && verdict !== 'AC') continue;

      const normTitle = normalize(act.problemTitle);
      solvedTitleSet.add(normTitle);
      if (act.problemId) {
        solvedKeySet.add(`${profile.platformId}:${normalize(act.problemId)}`);
        solvedKeySet.add(
          `${profile.platformId}:${normalize(act.problemId).replace(/[^a-z0-9]/g, '')}`
        );
      }

      for (const tag of act.topics) {
        const k = normalize(tag);
        topicCounts.set(k, (topicCounts.get(k) ?? 0) + 1);
      }

      const dedupKey = `${profile.platformId}:${normTitle}`;
      if (!revisionMap.has(dedupKey)) {
        revisionMap.set(dedupKey, {
          id: act.id,
          platformId: profile.platformId,
          problemTitle: act.problemTitle,
          problemUrl: act.problemUrl,
          submittedAt: act.submittedAt,
          verdict: act.verdict,
          topics: act.topics,
          catalogProblem: null,
        });
      }
    }
  }

  const solvedCatalogIds = new Set<string>();
  const solvedCatalogProblems: ProblemRecord[] = [];

  for (const problem of catalog) {
    const extNorm = normalize(problem.externalProblemId);
    const extCompact = extNorm.replace(/[^a-z0-9]/g, '');
    const titleNorm = normalize(problem.title);
    const lcSlug =
      problem.platformId === 'leetcode' ? extractLeetCodeSlug(problem.url) : null;

    const isSolved =
      solvedKeySet.has(`${problem.platformId}:${extNorm}`) ||
      solvedKeySet.has(`${problem.platformId}:${extCompact}`) ||
      (lcSlug ? solvedKeySet.has(`leetcode:${lcSlug}`) : false) ||
      solvedTitleSet.has(titleNorm);

    if (isSolved) {
      solvedCatalogIds.add(problem.id);
      solvedCatalogProblems.push(problem);

      for (const topic of problem.topics) {
        const k = normalize(topic);
        topicCounts.set(k, (topicCounts.get(k) ?? 0) + 1);
      }

      const revKey = `${problem.platformId}:${titleNorm}`;
      const existingRev = revisionMap.get(revKey);
      if (existingRev) {
        existingRev.catalogProblem = problem;
      }
    }
  }

  let level: UserPracticeLevel = 'beginner';
  if (totalSolved >= 200 || (highestRating !== null && highestRating >= 1600)) {
    level = 'advanced';
  } else if (totalSolved >= 40 || (highestRating !== null && highestRating >= 1100)) {
    level = 'intermediate';
  }

  const revisionProblems = Array.from(revisionMap.values())
    .sort((a, b) => b.submittedAt.localeCompare(a.submittedAt))
    .slice(0, 20);

  return {
    level,
    totalSolved,
    highestRating,
    solvedCatalogIds,
    solvedCatalogProblems,
    revisionProblems,
    topicCounts,
  };
}
