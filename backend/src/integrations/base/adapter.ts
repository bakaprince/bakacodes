import type {
  PlatformActivity,
  PlatformId,
  RatingPoint,
} from '@bakacodes/shared';

export interface NormalizedProfileSnapshot {
  platformId: PlatformId;
  username: string;
  displayName: string | null;
  profileUrl: string;
  avatarUrl: string | null;
  rating: number | null;
  maxRating: number | null;
  rankLabel: string | null;
  solvedCount: number | null;
  easySolved: number | null;
  mediumSolved: number | null;
  hardSolved: number | null;
  submissionCount: number | null;
  contestCount: number | null;
  ratingHistory: RatingPoint[];
  recentActivity: PlatformActivity[];
  fetchedAt: string;
}

export class PlatformAdapterError extends Error {
  constructor(
    public readonly code:
      | 'PROFILE_NOT_FOUND'
      | 'RATE_LIMITED'
      | 'UPSTREAM_UNAVAILABLE'
      | 'UNSUPPORTED_PLATFORM'
      | 'INVALID_RESPONSE',
    message: string,
    public readonly statusCode: number = 502
  ) {
    super(message);
    this.name = 'PlatformAdapterError';
  }
}

export interface PlatformAdapter {
  readonly platformId: PlatformId;
  fetchProfileSnapshot(username: string): Promise<NormalizedProfileSnapshot>;
}

export async function fetchJsonWithTimeout<T>(
  url: string,
  init: RequestInit = {},
  timeoutMs = 8000
): Promise<T> {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), timeoutMs);

  try {
    const response = await fetch(url, {
      ...init,
      signal: controller.signal,
      headers: {
        Accept: 'application/json',
        'User-Agent': 'BakaCodes/0.1 (+https://bakacodes.pages.dev)',
        ...init.headers,
      },
    });

    if (response.status === 429) {
      throw new PlatformAdapterError(
        'RATE_LIMITED',
        'External platform rate limit reached. Please try again shortly.',
        429
      );
    }

    if (response.status === 404) {
      throw new PlatformAdapterError(
        'PROFILE_NOT_FOUND',
        'Profile was not found on the external platform.',
        404
      );
    }

    if (!response.ok) {
      throw new PlatformAdapterError(
        'UPSTREAM_UNAVAILABLE',
        `External platform returned HTTP ${response.status}.`,
        502
      );
    }

    return (await response.json()) as T;
  } catch (err) {
    if (err instanceof PlatformAdapterError) {
      throw err;
    }
    if (err instanceof Error && err.name === 'AbortError') {
      throw new PlatformAdapterError(
        'UPSTREAM_UNAVAILABLE',
        'External platform request timed out.',
        504
      );
    }
    throw new PlatformAdapterError(
      'UPSTREAM_UNAVAILABLE',
      'Unable to reach external platform.',
      502
    );
  } finally {
    clearTimeout(timer);
  }
}
