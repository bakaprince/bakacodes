import type { PlatformActivity } from '@bakacodes/shared';
import {
  fetchJsonWithTimeout,
  PlatformAdapterError,
  type NormalizedProfileSnapshot,
  type PlatformAdapter,
} from '../base/adapter.js';

interface KenkooooAcRankResponse {
  count?: number;
  rank?: number;
}

interface KenkooooSubmission {
  id: number;
  epoch_second: number;
  problem_id: string;
  contest_id: string;
  user_id: string;
  language: string;
  result: string;
}

export class AtCoderAdapter implements PlatformAdapter {
  readonly platformId = 'atcoder' as const;

  async fetchProfileSnapshot(username: string): Promise<NormalizedProfileSnapshot> {
    const encoded = encodeURIComponent(username);
    const acRank = await fetchJsonWithTimeout<KenkooooAcRankResponse>(
      `https://kenkoooo.com/atcoder/atcoder-api/v3/user/ac_rank?user=${encoded}`
    );

    if (typeof acRank.count !== 'number') {
      throw new PlatformAdapterError(
        'PROFILE_NOT_FOUND',
        `AtCoder user "${username}" could not be verified.`,
        404
      );
    }

    const fromEpoch = Math.floor(Date.now() / 1000) - 90 * 24 * 60 * 60;
    let recentActivity: PlatformActivity[] = [];
    let submissionCount: number | null = null;

    try {
      const subs = await fetchJsonWithTimeout<KenkooooSubmission[]>(
        `https://kenkoooo.com/atcoder/atcoder-api/v3/user/submissions?user=${encoded}&from_second=${fromEpoch}`
      );
      if (Array.isArray(subs)) {
        submissionCount = subs.length;
        recentActivity = subs
          .sort((a, b) => b.epoch_second - a.epoch_second)
          .slice(0, 20)
          .map((sub) => ({
            id: `ac-sub-${sub.id}`,
            platformId: 'atcoder',
            problemId: sub.problem_id,
            problemTitle: sub.problem_id.replace(/_/g, ' ').toUpperCase(),
            problemUrl: `https://atcoder.jp/contests/${sub.contest_id}/tasks/${sub.problem_id}`,
            verdict: sub.result,
            language: sub.language,
            difficulty: null,
            topics: [],
            submittedAt: new Date(sub.epoch_second * 1000).toISOString(),
          }));
      }
    } catch {
      // Recent submissions are optional if Kenkoooo submissions endpoint is rate-limited
    }

    return {
      platformId: 'atcoder',
      username,
      displayName: username,
      profileUrl: `https://atcoder.jp/users/${encoded}`,
      avatarUrl: null,
      rating: null,
      maxRating: null,
      rankLabel: typeof acRank.rank === 'number' ? `AC Rank #${acRank.rank.toLocaleString('en-US')}` : null,
      solvedCount: acRank.count,
      easySolved: null,
      mediumSolved: null,
      hardSolved: null,
      submissionCount,
      contestCount: null,
      ratingHistory: [],
      recentActivity,
      fetchedAt: new Date().toISOString(),
    };
  }
}
