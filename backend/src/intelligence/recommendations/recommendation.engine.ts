import type {
  ConnectedProfile,
  ProblemRecord,
  RecommendationItem,
} from '@bakacodes/shared';
import { extractUserSolvedState } from '../solved-state.js';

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

  const solvedState = extractUserSolvedState(profiles, catalog);
  const { level, totalSolved, solvedCatalogIds, topicCounts } = solvedState;
  const connectedPlatforms = new Set(profiles.map((p) => p.platformId));

  // Strictly exclude all already-solved problems
  const candidates = catalog.filter((problem) => !solvedCatalogIds.has(problem.id));

  const scored: RecommendationItem[] = [];

  for (const problem of candidates) {
    const reasons: string[] = [];
    const basedOn: string[] = [];
    let score = 40;
    let category: RecommendationItem['category'] = 'difficulty_progression';
    let headline = `New ${problem.difficulty} problem for your ${level} level`;

    const problemTopicCounts = problem.topics.map((t) => ({
      topic: t,
      count: topicCounts.get(normalizeKey(t)) ?? 0,
    }));

    const unpracticedTopics = problemTopicCounts.filter((t) => t.count === 0);
    const practicedTopics = problemTopicCounts.filter((t) => t.count > 0);

    // Level-based difficulty calibration (never show solved problems)
    if (level === 'beginner') {
      if (problem.difficulty === 'easy') {
        score += 24;
        reasons.push(
          `Calibrated for your Beginner level (${totalSolved} verified solved) to build core pattern fluency.`
        );
        basedOn.push('Level: Beginner (Easy)');
      } else if (problem.difficulty === 'medium') {
        score += 8;
      } else {
        score -= 18;
      }
    } else if (level === 'intermediate') {
      if (problem.difficulty === 'medium') {
        score += 24;
        reasons.push(
          `Calibrated for your Intermediate level (${totalSolved} verified solved) — new Medium challenge.`
        );
        basedOn.push('Level: Intermediate (Medium)');
      } else if (problem.difficulty === 'hard') {
        score += 10;
      } else {
        score -= 6;
      }
    } else {
      if (problem.difficulty === 'hard') {
        score += 26;
        reasons.push(
          `Calibrated for your Advanced level (${totalSolved} verified solved) — Hard-tier problem.`
        );
        basedOn.push('Level: Advanced (Hard)');
      } else if (problem.difficulty === 'medium') {
        score += 14;
      } else {
        score -= 15;
      }
    }

    // Rule 2: Technique progression (e.g. Binary Search on Answer)
    if (problem.algorithms.includes('Binary Search on Answer')) {
      score += 20;
      category = 'next_technique';
      headline = 'Advance to Binary Search on Answer';
      reasons.push(
        'Applies a monotonic feasibility predicate over the answer space rather than an explicit sorted array.'
      );
      basedOn.push('Technique progression');
    }

    // Rule 3: Weak or unpracticed core topic
    const weakCore = unpracticedTopics.find((t) =>
      CORE_TOPICS.some((core) => normalizeKey(core) === normalizeKey(t.topic))
    );
    if (weakCore) {
      score += 18;
      if (category === 'difficulty_progression') {
        category = 'weak_topic';
        headline = `New ${weakCore.topic} practice (unpractised gap)`;
      }
      reasons.push(
        `No recent accepted submissions detected in ${weakCore.topic} across your connected profiles.`
      );
      basedOn.push(`Topic gap: ${weakCore.topic}`);
    }

    // Rule 4: Cross-platform bridge
    if (!connectedPlatforms.has(problem.platformId)) {
      score += 6;
      reasons.push(
        `Introduces ${problem.platformId} problem style (${problem.expectedTimeComplexity} target).`
      );
      basedOn.push(`Cross-platform: ${problem.platformId}`);
    } else if (practicedTopics.length > 0) {
      score += 8;
      reasons.push(
        `Builds on your ${practicedTopics.map((p) => p.topic).join(', ')} base with ${problem.techniques[0] ?? 'new constraints'}.`
      );
    }

    if (reasons.length === 0) {
      reasons.push(`Covers ${problem.topics.join(', ')} using ${problem.algorithms.join(', ')}.`);
    }

    scored.push({
      problem,
      score: Math.min(99, Math.max(10, score)),
      category,
      headline,
      reasons,
      basedOn,
    });
  }

  return scored.sort((a, b) => b.score - a.score).slice(0, limit);
}
