import type { PlatformActivity, RatingPoint } from '@bakacodes/shared';
import {
  fetchJsonWithTimeout,
  PlatformAdapterError,
  type NormalizedProfileSnapshot,
  type PlatformAdapter,
} from '../base/adapter.js';

interface CfUserInfoResponse {
  status: string;
  comment?: string;
  result?: Array<{
    handle: string;
    firstName?: string;
    lastName?: string;
    rating?: number;
    maxRating?: number;
    rank?: string;
    avatar?: string;
  }>;
}

interface CfRatingResponse {
  status: string;
  result?: Array<{
    contestId: number;
    contestName: string;
    rank: number;
    newRating: number;
    ratingUpdateTimeSeconds: number;
  }>;
}

interface CfStatusResponse {
  status: string;
  result?: Array<{
    id: number;
    creationTimeSeconds: number;
    programmingLanguage: string;
    verdict?: string;
    problem: {
      contestId?: number;
      index: string;
      name: string;
      rating?: number;
      tags: string[];
    };
  }>;
}

export class CodeforcesAdapter implements PlatformAdapter {
  readonly platformId = 'codeforces' as const;

  async fetchProfileSnapshot(username: string): Promise<NormalizedProfileSnapshot> {
    const encoded = encodeURIComponent(username);
    const infoUrl = `https://codeforces.com/api/user.info?handles=${encoded}`;

    const infoData = await fetchJsonWithTimeout<CfUserInfoResponse>(infoUrl);
    if (infoData.status !== 'OK' || !infoData.result || infoData.result.length === 0) {
      throw new PlatformAdapterError(
        'PROFILE_NOT_FOUND',
        infoData.comment ?? `Codeforces handle "${username}" was not found.`,
        404
      );
    }

    const user = infoData.result[0]!;
    const [ratingResult, statusResult] = await Promise.allSettled([
      fetchJsonWithTimeout<CfRatingResponse>(
        `https://codeforces.com/api/user.rating?handle=${encoded}`
      ),
      fetchJsonWithTimeout<CfStatusResponse>(
        `https://codeforces.com/api/user.status?handle=${encoded}&from=1&count=1000`
      ),
    ]);

    const ratingHistory: RatingPoint[] = [];
    if (
      ratingResult.status === 'fulfilled' &&
      ratingResult.value.status === 'OK' &&
      Array.isArray(ratingResult.value.result)
    ) {
      for (const entry of ratingResult.value.result) {
        ratingHistory.push({
          contestId: String(entry.contestId),
          contestName: entry.contestName,
          rating: entry.newRating,
          rank: entry.rank,
          timestamp: new Date(entry.ratingUpdateTimeSeconds * 1000).toISOString(),
        });
      }
    }

    const solvedKeys = new Set<string>();
    const recentActivity: PlatformActivity[] = [];
    let submissionCount: number | null = null;

    if (
      statusResult.status === 'fulfilled' &&
      statusResult.value.status === 'OK' &&
      Array.isArray(statusResult.value.result)
    ) {
      const subs = statusResult.value.result;
      submissionCount = subs.length;
      for (const sub of subs) {
        const key = `${sub.problem.contestId ?? 'x'}-${sub.problem.index}`;
        if (sub.verdict === 'OK') {
          solvedKeys.add(key);
        }
        if (recentActivity.length < 25) {
          const problemUrl = sub.problem.contestId
            ? `https://codeforces.com/problemset/problem/${sub.problem.contestId}/${sub.problem.index}`
            : null;
          recentActivity.push({
            id: `cf-sub-${sub.id}`,
            platformId: 'codeforces',
            problemId: key,
            problemTitle: sub.problem.name,
            problemUrl,
            verdict: sub.verdict ?? 'UNKNOWN',
            language: sub.programmingLanguage,
            difficulty: sub.problem.rating ? String(sub.problem.rating) : null,
            topics: sub.problem.tags ?? [],
            submittedAt: new Date(sub.creationTimeSeconds * 1000).toISOString(),
          });
        }
      }
    }

    const fullName = [user.firstName, user.lastName].filter(Boolean).join(' ').trim();

    return {
      platformId: 'codeforces',
      username: user.handle,
      displayName: fullName || user.handle,
      profileUrl: `https://codeforces.com/profile/${encodeURIComponent(user.handle)}`,
      avatarUrl: user.avatar ?? null,
      rating: typeof user.rating === 'number' ? user.rating : null,
      maxRating: typeof user.maxRating === 'number' ? user.maxRating : null,
      rankLabel: user.rank ?? null,
      solvedCount: statusResult.status === 'fulfilled' ? solvedKeys.size : null,
      easySolved: null,
      mediumSolved: null,
      hardSolved: null,
      submissionCount,
      contestCount: ratingHistory.length > 0 ? ratingHistory.length : null,
      ratingHistory,
      recentActivity,
      fetchedAt: new Date().toISOString(),
    };
  }
}
