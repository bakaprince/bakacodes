import type {
  DifficultyBand,
  ProblemRecord,
  SimilarityBreakdown,
  SimilarProblemMatch,
} from '@bakacodes/shared';

function jaccard(a: string[], b: string[]): { score: number; shared: string[] } {
  const setA = new Set(a.map((s) => s.toLowerCase()));
  const setB = new Set(b.map((s) => s.toLowerCase()));
  if (setA.size === 0 && setB.size === 0) return { score: 0, shared: [] };

  const shared: string[] = [];
  for (const item of a) {
    if (setB.has(item.toLowerCase())) {
      shared.push(item);
    }
  }

  const unionSize = new Set([...setA, ...setB]).size;
  return {
    score: unionSize === 0 ? 0 : shared.length / unionSize,
    shared,
  };
}

const DIFFICULTY_RANK: Record<DifficultyBand, number> = {
  easy: 1,
  medium: 2,
  hard: 3,
};

function difficultySimilarity(a: DifficultyBand, b: DifficultyBand): number {
  const diff = Math.abs(DIFFICULTY_RANK[a] - DIFFICULTY_RANK[b]);
  if (diff === 0) return 1;
  if (diff === 1) return 0.5;
  return 0.1;
}

export function computeProblemSimilarity(
  source: ProblemRecord,
  candidate: ProblemRecord
): SimilarProblemMatch {
  const alg = jaccard(source.algorithms, candidate.algorithms);
  const tech = jaccard(source.techniques, candidate.techniques);
  const ds = jaccard(source.dataStructures, candidate.dataStructures);
  const topic = jaccard(source.topics, candidate.topics);
  const diffScore = difficultySimilarity(source.difficulty, candidate.difficulty);
  const complexityScore =
    source.expectedTimeComplexity === candidate.expectedTimeComplexity ? 1 : 0;

  const breakdown: SimilarityBreakdown = {
    algorithmOverlap: Number(alg.score.toFixed(3)),
    techniqueOverlap: Number(tech.score.toFixed(3)),
    dataStructureOverlap: Number(ds.score.toFixed(3)),
    topicOverlap: Number(topic.score.toFixed(3)),
    difficultyProximity: diffScore,
    complexityMatch: complexityScore,
  };

  const weighted =
    breakdown.algorithmOverlap * 0.3 +
    breakdown.techniqueOverlap * 0.25 +
    breakdown.dataStructureOverlap * 0.15 +
    breakdown.topicOverlap * 0.15 +
    breakdown.difficultyProximity * 0.08 +
    breakdown.complexityMatch * 0.07;

  const reasons: string[] = [];
  if (alg.shared.length > 0) {
    reasons.push(`Shared algorithm: ${alg.shared.join(', ')}`);
  }
  if (tech.shared.length > 0) {
    reasons.push(`Shared solving technique: ${tech.shared.join(', ')}`);
  }
  if (ds.shared.length > 0) {
    reasons.push(`Uses the same data structure: ${ds.shared.join(', ')}`);
  }
  if (topic.shared.length > 0) {
    reasons.push(`Overlapping domain topics: ${topic.shared.join(', ')}`);
  }
  if (complexityScore === 1) {
    reasons.push(`Matching expected time complexity (${source.expectedTimeComplexity})`);
  }
  if (source.platformId !== candidate.platformId && reasons.length > 0) {
    reasons.push(`Cross-platform conceptual match (${candidate.platformId})`);
  }

  return {
    problem: candidate,
    score: Math.round(weighted * 100),
    breakdown,
    reasons,
  };
}

export function findSimilarProblems(
  source: ProblemRecord,
  catalog: ProblemRecord[],
  limit = 6
): SimilarProblemMatch[] {
  return catalog
    .filter((p) => p.id !== source.id)
    .map((candidate) => computeProblemSimilarity(source, candidate))
    .filter(
      (match) =>
        match.score >= 22 &&
        (match.breakdown.algorithmOverlap > 0 ||
          match.breakdown.techniqueOverlap > 0 ||
          match.breakdown.dataStructureOverlap > 0)
    )
    .sort((a, b) => b.score - a.score)
    .slice(0, limit);
}
