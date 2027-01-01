import type { PlatformId } from './platform.js';

export type DifficultyBand = 'easy' | 'medium' | 'hard';

export interface ProblemRecord {
  id: string;
  platformId: PlatformId;
  externalProblemId: string;
  title: string;
  url: string;
  difficulty: DifficultyBand;
  platformRating: number | null;
  topics: string[];
  algorithms: string[];
  dataStructures: string[];
  techniques: string[];
  constraintProfile: string;
  expectedTimeComplexity: string;
  expectedSpaceComplexity: string;
  summary: string;
}

export interface SimilarityBreakdown {
  topicOverlap: number;
  algorithmOverlap: number;
  techniqueOverlap: number;
  dataStructureOverlap: number;
  difficultyProximity: number;
  complexityMatch: number;
}

export interface SimilarProblemMatch {
  problem: ProblemRecord;
  score: number;
  breakdown: SimilarityBreakdown;
  reasons: string[];
}

export interface RecommendationItem {
  problem: ProblemRecord;
  score: number;
  category: 'weak_topic' | 'difficulty_progression' | 'next_technique' | 'cross_platform_bridge';
  headline: string;
  reasons: string[];
  basedOn: string[];
}

export type UserPracticeLevel = 'beginner' | 'intermediate' | 'advanced';

export interface RevisionProblemItem {
  id: string;
  platformId: PlatformId;
  problemTitle: string;
  problemUrl: string | null;
  submittedAt: string;
  verdict: string;
  topics: string[];
  catalogProblem: ProblemRecord | null;
}

export interface TopicStat {
  topic: string;
  solvedCount: number;
  platforms: PlatformId[];
}

export interface DailyActivityPoint {
  date: string;
  submissions: number;
  accepted: number;
}

export interface AnalyticsOverview {
  connectedCount: number;
  totalSolved: number | null;
  platformsWithSolvedCount: number;
  highestRating: {
    platformId: PlatformId;
    rating: number;
    rankLabel: string | null;
  } | null;
  difficultyBreakdown: {
    easy: number;
    medium: number;
    hard: number;
    hasData: boolean;
  };
  platformComparison: Array<{
    platformId: PlatformId;
    username: string;
    solvedCount: number | null;
    rating: number | null;
    maxRating: number | null;
    contestCount: number | null;
    freshness: string;
  }>;
  topicDistribution: TopicStat[];
  activityTimeline: DailyActivityPoint[];
  ratingSeries: Array<{
    platformId: PlatformId;
    username: string;
    points: Array<{
      date: string;
      rating: number;
      contestName: string;
    }>;
  }>;
  notes: string[];
}
