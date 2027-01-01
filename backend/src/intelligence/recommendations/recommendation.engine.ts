import type {
  ConnectedProfile,
  ProblemRecord,
  RecommendationItem,
} from '@bakacodes/shared';

const CORE_TOPICS = [
  'Binary Search',
  'Two Pointers',
  'Sliding Window',
  'Dynamic Programming',
  'Graphs',
  'Stack',
  'Hashing',
  'Greedy',
];

function normalizeKey(value: string): string {
  return value.trim().toLowerCase();
}

export function generateRecommendations(
  profiles: ConnectedProfile[],
  catalog: ProblemRecord[],
  limit = 8
): RecommendationItem[] {
  if (profiles.length === 0) {
    return [];
  }

  const solvedProblemKeys = new Set<string>();
  const topicCounts = new Map<string, number>();
  const connectedPlatforms = new Set(profiles.map((p) => p.platformId));

  for (const profile of profiles) {
    for (const act of profile.recentActivity) {
      const verdict = act.verdict.toUpperCase();
      if (verdict === 'OK' || verdict === 'AC') {
        if (act.problemId) {
          solvedProblemKeys.add(`${profile.platformId}:${normalizeKey(act.problemId)}`);
        }
        solvedProblemKeys.add(normalizeKey(act.problemTitle));
        for (const tag of act.topics) {
          const key = normalizeKey(tag);
          topicCounts.set(key, (topicCounts.get(key) ?? 0) + 1);
        }
      }
    }
  }

  // Also enrich topic counts from catalog matches on recent activity
  for (const problem of catalog) {
    const matchedById = solvedProblemKeys.has(
      `${problem.platformId}:${normalizeKey(problem.externalProblemId)}`
    );
    const matchedByTitle = solvedProblemKeys.has(normalizeKey(problem.title));
    if (matchedById || matchedByTitle) {
      for (const topic of problem.topics) {
        const key = normalizeKey(topic);
        topicCounts.set(key, (topicCounts.get(key) ?? 0) + 1);
      }
    }
  }

  const totalSolvedAcrossProfiles = profiles.reduce(
    (sum, p) => sum + (p.statistics?.solvedCount ?? 0),
    0
  );

  const candidates = catalog.filter((problem) => {
    const byId = solvedProblemKeys.has(
      `${problem.platformId}:${normalizeKey(problem.externalProblemId)}`
    );
    const byTitle = solvedProblemKeys.has(normalizeKey(problem.title));
    return !byId && !byTitle;
  });

  const scored: RecommendationItem[] = [];

  for (const problem of candidates) {
    const reasons: string[] = [];
    const basedOn: string[] = [];
    let score = 40;
    let category: RecommendationItem['category'] = 'weak_topic';
    let headline = `Build coverage in ${problem.topics[0] ?? 'core DSA'}`;

    const problemTopicCounts = problem.topics.map((t) => ({
      topic: t,
      count: topicCounts.get(normalizeKey(t)) ?? 0,
    }));

    const unpracticedTopics = problemTopicCounts.filter((t) => t.count === 0);
    const practicedTopics = problemTopicCounts.filter((t) => t.count > 0);

    // Rule 1: Binary search on answer progression
    if (
      problem.algorithms.includes('Binary Search on Answer') &&
      (topicCounts.get('binary search') ?? 0) >= 0
    ) {
      score += 28;
      category = 'next_technique';
      headline = 'Advance from standard search to Binary Search on Answer';
      reasons.push(
        'Applies a monotonic feasibility predicate over the answer space rather than an explicit sorted array.'
      );
      basedOn.push('Binary Search technique progression');
    }

    // Rule 2: Weak or unpracticed core topic
    const weakCore = unpracticedTopics.find((t) =>
      CORE_TOPICS.some((core) => normalizeKey(core) === normalizeKey(t.topic))
    );
    if (weakCore) {
      score += 22;
      if (category === 'weak_topic') {
        headline = `Strengthen under-practiced topic: ${weakCore.topic}`;
      }
      reasons.push(
        `No recent accepted submissions detected in ${weakCore.topic} across your connected profiles.`
      );
      basedOn.push(`Topic gap: ${weakCore.topic}`);
    }

    // Rule 3: Difficulty progression based on solved volume
    if (totalSolvedAcrossProfiles < 50 && problem.difficulty === 'easy') {
      score += 18;
      category = 'difficulty_progression';
      reasons.push('Calibrated for foundational pattern consolidation (Easy difficulty).');
      basedOn.push(`Total verified solved: ${totalSolvedAcrossProfiles}`);
    } else if (
      totalSolvedAcrossProfiles >= 50 &&
      totalSolvedAcrossProfiles < 250 &&
      problem.difficulty === 'medium'
    ) {
      score += 18;
      category = 'difficulty_progression';
      reasons.push('Matches your current intermediate progression (Medium difficulty).');
      basedOn.push(`Total verified solved: ${totalSolvedAcrossProfiles}`);
    } else if (totalSolvedAcrossProfiles >= 250 && problem.difficulty === 'hard') {
      score += 16;
      category = 'difficulty_progression';
      reasons.push('Challenges your established base with a Hard-tier variation.');
      basedOn.push(`Total verified solved: ${totalSolvedAcrossProfiles}`);
    }

    // Rule 4: Cross-platform bridge
    if (!connectedPlatforms.has(problem.platformId)) {
      score += 8;
      category = 'cross_platform_bridge';
      reasons.push(
        `Introduces ${problem.platformId} problem style (${problem.expectedTimeComplexity} target).`
      );
      basedOn.push(`Cross-platform exposure: ${problem.platformId}`);
    } else if (practicedTopics.length > 0) {
      score += 10;
      reasons.push(
        `Reinforces ${practicedTopics.map((p) => p.topic).join(', ')} with ${problem.techniques[0] ?? 'a new constraint profile'}.`
      );
      basedOn.push(`Recent activity in ${practicedTopics[0]!.topic}`);
    }

    if (reasons.length === 0) {
      reasons.push(`Covers ${problem.topics.join(', ')} using ${problem.algorithms.join(', ')}.`);
    }

    scored.push({
      problem,
      score: Math.min(99, score),
      category,
      headline,
      reasons,
      basedOn,
    });
  }

  return scored.sort((a, b) => b.score - a.score).slice(0, limit);
}
