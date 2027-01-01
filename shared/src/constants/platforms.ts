import type { PlatformDefinition, PlatformId } from '../types/platform.js';

export const PLATFORM_REGISTRY: Record<PlatformId, PlatformDefinition> = {
  codeforces: {
    id: 'codeforces',
    name: 'Codeforces',
    shortName: 'CF',
    baseUrl: 'https://codeforces.com',
    supported: true,
    linkOnly: false,
    integrationMethod: 'Official public REST API (user.info, user.rating, user.status)',
    limitationNote: 'Solved count is derived from up to 1,000 most recent submissions via user.status.',
    capabilities: {
      profile: true,
      rating: true,
      maxRating: true,
      solvedCount: true,
      submissions: true,
      contests: true,
      recentActivity: true,
      ratingHistory: true,
      problemCatalog: true,
    },
  },
  leetcode: {
    id: 'leetcode',
    name: 'LeetCode',
    shortName: 'LC',
    baseUrl: 'https://leetcode.com',
    supported: true,
    linkOnly: false,
    integrationMethod: 'Public GraphQL endpoint (matchedUser, submitStats, userContestRanking)',
    limitationNote: 'Contest rating history is not exposed in full; only current contest summary and recent AC submissions are available.',
    capabilities: {
      profile: true,
      rating: true,
      maxRating: false,
      solvedCount: true,
      submissions: true,
      contests: true,
      recentActivity: true,
      ratingHistory: false,
      problemCatalog: true,
    },
  },
  atcoder: {
    id: 'atcoder',
    name: 'AtCoder',
    shortName: 'AC',
    baseUrl: 'https://atcoder.jp',
    supported: true,
    linkOnly: false,
    integrationMethod: 'Public Kenkoooo AtCoder Problems API (ac_rank, user/submissions)',
    limitationNote: 'Contest rating requires scraping atcoder.jp HTML; only verified AC count and recent submissions from Kenkoooo API are reported.',
    capabilities: {
      profile: true,
      rating: false,
      maxRating: false,
      solvedCount: true,
      submissions: true,
      contests: false,
      recentActivity: true,
      ratingHistory: false,
      problemCatalog: true,
    },
  },
  codechef: {
    id: 'codechef',
    name: 'CodeChef',
    shortName: 'CC',
    baseUrl: 'https://www.codechef.com',
    supported: false,
    linkOnly: true,
    integrationMethod: 'Linked profile URL only (no free unauthenticated public API)',
    limitationNote: 'Saved as a linked profile handle; live statistics are unavailable under BakaCodes ₹0 and anti-scraping rules.',
    capabilities: {
      profile: false,
      rating: false,
      maxRating: false,
      solvedCount: false,
      submissions: false,
      contests: false,
      recentActivity: false,
      ratingHistory: false,
      problemCatalog: false,
    },
  },
  geeksforgeeks: {
    id: 'geeksforgeeks',
    name: 'GeeksforGeeks',
    shortName: 'GFG',
    baseUrl: 'https://www.geeksforgeeks.org',
    supported: false,
    linkOnly: true,
    integrationMethod: 'Linked profile URL only (no official public API)',
    limitationNote: 'Saved as a linked profile handle; live statistics are unavailable until a permitted public API exists.',
    capabilities: {
      profile: false,
      rating: false,
      maxRating: false,
      solvedCount: false,
      submissions: false,
      contests: false,
      recentActivity: false,
      ratingHistory: false,
      problemCatalog: false,
    },
  },
  hackerrank: {
    id: 'hackerrank',
    name: 'HackerRank',
    shortName: 'HR',
    baseUrl: 'https://www.hackerrank.com',
    supported: false,
    linkOnly: true,
    integrationMethod: 'Linked profile URL only (no unauthenticated public stats API)',
    limitationNote: 'Saved as a linked profile handle; live statistics are unavailable without authenticated API access.',
    capabilities: {
      profile: false,
      rating: false,
      maxRating: false,
      solvedCount: false,
      submissions: false,
      contests: false,
      recentActivity: false,
      ratingHistory: false,
      problemCatalog: false,
    },
  },
};

export function buildPlatformProfileUrl(
  platformId: PlatformId,
  username: string
): string {
  const encoded = encodeURIComponent(username);
  switch (platformId) {
    case 'codeforces':
      return `https://codeforces.com/profile/${encoded}`;
    case 'leetcode':
      return `https://leetcode.com/u/${encoded}/`;
    case 'atcoder':
      return `https://atcoder.jp/users/${encoded}`;
    case 'codechef':
      return `https://www.codechef.com/users/${encoded}`;
    case 'geeksforgeeks':
      return `https://www.geeksforgeeks.org/user/${encoded}/`;
    case 'hackerrank':
      return `https://www.hackerrank.com/profile/${encoded}`;
  }
}

export const PLATFORM_LIST: PlatformDefinition[] = Object.values(PLATFORM_REGISTRY);
