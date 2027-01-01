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

const PLATFORM_DOMAINS: Record<PlatformId, string[]> = {
  codeforces: ['codeforces.com', 'www.codeforces.com'],
  leetcode: ['leetcode.com', 'www.leetcode.com'],
  atcoder: ['atcoder.jp', 'www.atcoder.jp'],
  codechef: ['codechef.com', 'www.codechef.com'],
  geeksforgeeks: ['geeksforgeeks.org', 'www.geeksforgeeks.org', 'auth.geeksforgeeks.org'],
  hackerrank: ['hackerrank.com', 'www.hackerrank.com'],
};

const HANDLE_REGEX = /^[a-zA-Z0-9._-]{1,64}$/;

export function extractPlatformHandle(
  platformId: PlatformId,
  rawInput: string
): { handle: string | null; error?: string } {
  const trimmed = rawInput.trim();
  if (!trimmed) {
    return { handle: null, error: 'Please enter a username or profile URL.' };
  }

  const looksLikeUrl =
    /^https?:\/\//i.test(trimmed) ||
    trimmed.includes('/') ||
    /\.(com|jp|org)\b/i.test(trimmed);

  if (looksLikeUrl) {
    let parsed: URL;
    try {
      parsed = new URL(/^https?:\/\//i.test(trimmed) ? trimmed : `https://${trimmed}`);
    } catch {
      return { handle: null, error: 'Please enter a valid profile URL or username.' };
    }

    const host = parsed.hostname.toLowerCase();
    const expectedDomains = PLATFORM_DOMAINS[platformId];
    if (!expectedDomains.includes(host)) {
      return {
        handle: null,
        error: `Please enter a valid ${PLATFORM_REGISTRY[platformId].name} URL or username.`,
      };
    }

    const segments = parsed.pathname.split('/').filter(Boolean);
    let candidate: string | undefined;

    switch (platformId) {
      case 'codeforces':
        candidate = segments[0] === 'profile' ? segments[1] : segments[0];
        break;
      case 'leetcode':
        candidate = segments[0] === 'u' || segments[0] === 'profile' ? segments[1] : segments[0];
        break;
      case 'atcoder':
      case 'codechef':
        candidate = segments[0] === 'users' ? segments[1] : segments[0];
        break;
      case 'geeksforgeeks':
        candidate = segments[0] === 'user' || segments[0] === 'profile' ? segments[1] : segments[0];
        break;
      case 'hackerrank':
        candidate = segments[0] === 'profile' ? segments[1] : segments[0];
        break;
    }

    const decoded = candidate ? decodeURIComponent(candidate).replace(/^@/, '').trim() : '';
    if (!decoded || !HANDLE_REGEX.test(decoded)) {
      return {
        handle: null,
        error: `Could not find a valid username in that ${PLATFORM_REGISTRY[platformId].name} URL.`,
      };
    }
    return { handle: decoded };
  }

  const clean = trimmed.replace(/^@/, '');
  if (!HANDLE_REGEX.test(clean)) {
    return {
      handle: null,
      error: 'Usernames may only contain letters, numbers, dots, underscores, and hyphens.',
    };
  }
  return { handle: clean };
}
