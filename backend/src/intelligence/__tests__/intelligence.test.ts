import { describe, expect, it } from 'vitest';
import { SEED_PROBLEMS, type ConnectedProfile } from '@bakacodes/shared';
import { findSimilarProblems } from '../similarity/similarity.engine.js';
import { generateRecommendations } from '../recommendations/recommendation.engine.js';
import { buildAnalyticsOverview } from '../analytics/analytics.engine.js';
import { extractUserSolvedState } from '../solved-state.js';

describe('Similarity Engine', () => {
  it('matches conceptual binary-search-on-answer problems across platforms with reasons', () => {
    const koko = SEED_PROBLEMS.find((p) => p.id === 'lc-875');
    expect(koko).toBeDefined();

    const matches = findSimilarProblems(koko!, SEED_PROBLEMS, 5);
    expect(matches.length).toBeGreaterThanOrEqual(3);

    const matchedIds = matches.map((m) => m.problem.id);
    expect(matchedIds).toContain('lc-1011');
    expect(matchedIds).toContain('cf-1201c');
    expect(matchedIds).toContain('ac-abc319d');

    for (const match of matches) {
      expect(match.score).toBeGreaterThanOrEqual(22);
      expect(match.reasons.length).toBeGreaterThan(0);
    }
  });

  it('does not include the source problem in similar matches', () => {
    const twoSum = SEED_PROBLEMS.find((p) => p.id === 'lc-1')!;
    const matches = findSimilarProblems(twoSum, SEED_PROBLEMS, 10);
    expect(matches.some((m) => m.problem.id === 'lc-1')).toBe(false);
  });
});

describe('Recommendation Engine', () => {
  it('returns empty list when no profiles are connected', () => {
    const recs = generateRecommendations([], SEED_PROBLEMS);
    expect(recs).toEqual([]);
  });

  it('returns explainable recommendations excluding already-solved problems', () => {
    const mockProfile: ConnectedProfile = {
      id: 'prof-1',
      platformId: 'codeforces',
      username: 'tourist_test',
      displayName: 'Test User',
      profileUrl: 'https://codeforces.com/profile/tourist_test',
      avatarUrl: null,
      connectionStatus: 'connected',
      lastSyncedAt: '2027-01-01T00:00:00.000Z',
      lastError: null,
      isDemo: false,
      createdAt: '2027-01-01T00:00:00.000Z',
      statistics: {
        connectedProfileId: 'prof-1',
        rating: 1450,
        maxRating: 1500,
        rankLabel: 'specialist',
        solvedCount: 120,
        easySolved: null,
        mediumSolved: null,
        hardSolved: null,
        submissionCount: 250,
        contestCount: 12,
        fetchedAt: '2027-01-01T00:00:00.000Z',
        freshness: 'live',
      },
      ratingHistory: [],
      recentActivity: [
        {
          id: 'act-1',
          platformId: 'codeforces',
          problemId: '4A',
          problemTitle: 'Watermelon',
          problemUrl: 'https://codeforces.com/problemset/problem/4/A',
          verdict: 'OK',
          language: 'GNU C++20',
          difficulty: '800',
          topics: ['math', 'implementation'],
          submittedAt: '2027-01-01T00:00:00.000Z',
        },
      ],
    };

    const recs = generateRecommendations([mockProfile], SEED_PROBLEMS, 6);
    expect(recs.length).toBe(6);
    expect(recs.some((r) => r.problem.id === 'cf-4a')).toBe(false);

    for (const rec of recs) {
      expect(rec.headline.length).toBeGreaterThan(0);
      expect(rec.reasons.length).toBeGreaterThan(0);
      expect(rec.score).toBeGreaterThan(0);
    }
  });

  it('matches LeetCode titleSlug (two-sum) into solvedCatalogProblems & revisionProblems and excludes it from recommendations', () => {
    const lcProfile: ConnectedProfile = {
      id: 'prof-lc',
      platformId: 'leetcode',
      username: 'lc_user',
      displayName: 'LC User',
      profileUrl: 'https://leetcode.com/u/lc_user/',
      avatarUrl: null,
      connectionStatus: 'connected',
      lastSyncedAt: '2027-01-01T00:00:00.000Z',
      lastError: null,
      isDemo: false,
      createdAt: '2027-01-01T00:00:00.000Z',
      statistics: {
        connectedProfileId: 'prof-lc',
        rating: null,
        maxRating: null,
        rankLabel: null,
        solvedCount: 10,
        easySolved: 8,
        mediumSolved: 2,
        hardSolved: 0,
        submissionCount: 20,
        contestCount: null,
        fetchedAt: '2027-01-01T00:00:00.000Z',
        freshness: 'live',
      },
      ratingHistory: [],
      recentActivity: [
        {
          id: 'lc-sub-1',
          platformId: 'leetcode',
          problemId: 'two-sum',
          problemTitle: 'Two Sum',
          problemUrl: 'https://leetcode.com/problems/two-sum/',
          verdict: 'AC',
          language: null,
          difficulty: null,
          topics: [],
          submittedAt: '2027-01-01T00:00:00.000Z',
        },
      ],
    };

    const solvedState = extractUserSolvedState([lcProfile], SEED_PROBLEMS);
    expect(solvedState.level).toBe('beginner');
    expect(solvedState.solvedCatalogProblems.some((p) => p.id === 'lc-1')).toBe(true);
    expect(solvedState.revisionProblems.length).toBe(1);

    const recs = generateRecommendations([lcProfile], SEED_PROBLEMS, 10);
    expect(recs.some((r) => r.problem.id === 'lc-1')).toBe(false);
  });
});

describe('Analytics Engine', () => {
  it('handles empty profiles without fabricating statistics', () => {
    const overview = buildAnalyticsOverview([]);
    expect(overview.connectedCount).toBe(0);
    expect(overview.totalSolved).toBeNull();
    expect(overview.highestRating).toBeNull();
    expect(overview.difficultyBreakdown.hasData).toBe(false);
  });

  it('preserves null ratings instead of coercing to zero', () => {
    const atcoderProfile: ConnectedProfile = {
      id: 'prof-ac',
      platformId: 'atcoder',
      username: 'ac_user',
      displayName: 'ac_user',
      profileUrl: 'https://atcoder.jp/users/ac_user',
      avatarUrl: null,
      connectionStatus: 'connected',
      lastSyncedAt: '2027-01-01T00:00:00.000Z',
      lastError: null,
      isDemo: false,
      createdAt: '2027-01-01T00:00:00.000Z',
      statistics: {
        connectedProfileId: 'prof-ac',
        rating: null,
        maxRating: null,
        rankLabel: 'AC Rank #1200',
        solvedCount: 42,
        easySolved: null,
        mediumSolved: null,
        hardSolved: null,
        submissionCount: 60,
        contestCount: null,
        fetchedAt: '2027-01-01T00:00:00.000Z',
        freshness: 'live',
      },
      ratingHistory: [],
      recentActivity: [],
    };

    const overview = buildAnalyticsOverview([atcoderProfile]);
    expect(overview.totalSolved).toBe(42);
    expect(overview.highestRating).toBeNull();
    expect(overview.platformComparison[0]?.rating).toBeNull();
    expect(overview.ratingSeries).toEqual([]);
    expect(overview.notes.length).toBeGreaterThan(0);
  });
});
