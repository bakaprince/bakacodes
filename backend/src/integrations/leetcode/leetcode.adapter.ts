import type { PlatformActivity } from '@bakacodes/shared';
import {
  fetchJsonWithTimeout,
  PlatformAdapterError,
  type NormalizedProfileSnapshot,
  type PlatformAdapter,
} from '../base/adapter.js';

interface LeetCodeGraphqlResponse {
  data?: {
    matchedUser?: {
      username: string;
      profile?: {
        realName?: string;
        userAvatar?: string;
        ranking?: number;
      };
      submitStats?: {
        acSubmissionNum?: Array<{
          difficulty: 'All' | 'Easy' | 'Medium' | 'Hard';
          count: number;
          submissions: number;
        }>;
        totalSubmissionNum?: Array<{
          difficulty: string;
          count: number;
          submissions: number;
        }>;
      };
    } | null;
    userContestRanking?: {
      attendedContestsCount: number;
      rating: number;
      globalRanking?: number;
    } | null;
    recentAcSubmissionList?: Array<{
      id: string;
      title: string;
      titleSlug: string;
      timestamp: string;
    }> | null;
  };
  errors?: Array<{ message: string }>;
}

const LEETCODE_QUERY = `
  query getUserProfile($username: String!) {
    matchedUser(username: $username) {
      username
      profile {
        realName
        userAvatar
        ranking
      }
      submitStats {
        acSubmissionNum {
          difficulty
          count
          submissions
        }
        totalSubmissionNum {
          difficulty
          count
          submissions
        }
      }
    }
    userContestRanking(username: $username) {
      attendedContestsCount
      rating
      globalRanking
    }
    recentAcSubmissionList(username: $username, limit: 20) {
      id
      title
      titleSlug
      timestamp
    }
  }
`;

export class LeetCodeAdapter implements PlatformAdapter {
  readonly platformId = 'leetcode' as const;

  async fetchProfileSnapshot(username: string): Promise<NormalizedProfileSnapshot> {
    const response = await fetchJsonWithTimeout<LeetCodeGraphqlResponse>(
      'https://leetcode.com/graphql',
      {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Referer: 'https://leetcode.com',
          Origin: 'https://leetcode.com',
        },
        body: JSON.stringify({
          query: LEETCODE_QUERY,
          variables: { username },
        }),
      },
      9000
    );

    const matchedUser = response.data?.matchedUser;
    if (!matchedUser) {
      throw new PlatformAdapterError(
        'PROFILE_NOT_FOUND',
        `LeetCode user "${username}" was not found.`,
        404
      );
    }

    const acStats = matchedUser.submitStats?.acSubmissionNum ?? [];
    const totalStats = matchedUser.submitStats?.totalSubmissionNum ?? [];

    const findCount = (diff: 'All' | 'Easy' | 'Medium' | 'Hard') =>
      acStats.find((s) => s.difficulty === diff)?.count ?? null;

    const totalSubmissions =
      totalStats.find((s) => s.difficulty === 'All')?.submissions ?? null;

    const contest = response.data?.userContestRanking;
    const recentList = response.data?.recentAcSubmissionList ?? [];

    const recentActivity: PlatformActivity[] = recentList.map((item) => ({
      id: `lc-sub-${item.id}`,
      platformId: 'leetcode',
      problemId: item.titleSlug,
      problemTitle: item.title,
      problemUrl: `https://leetcode.com/problems/${item.titleSlug}/`,
      verdict: 'AC',
      language: null,
      difficulty: null,
      topics: [],
      submittedAt: new Date(Number(item.timestamp) * 1000).toISOString(),
    }));

    const ranking = matchedUser.profile?.ranking;

    return {
      platformId: 'leetcode',
      username: matchedUser.username,
      displayName: matchedUser.profile?.realName?.trim() || matchedUser.username,
      profileUrl: `https://leetcode.com/u/${encodeURIComponent(matchedUser.username)}/`,
      avatarUrl: matchedUser.profile?.userAvatar ?? null,
      rating: contest?.rating ? Math.round(contest.rating) : null,
      maxRating: null,
      rankLabel: ranking ? `Global #${ranking.toLocaleString('en-US')}` : null,
      solvedCount: findCount('All'),
      easySolved: findCount('Easy'),
      mediumSolved: findCount('Medium'),
      hardSolved: findCount('Hard'),
      submissionCount: totalSubmissions,
      contestCount: contest?.attendedContestsCount ?? null,
      ratingHistory: [],
      recentActivity,
      fetchedAt: new Date().toISOString(),
    };
  }
}
