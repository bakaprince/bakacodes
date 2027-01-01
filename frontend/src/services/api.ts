import type {
  AnalyticsOverview,
  ApiResponse,
  ConnectedProfile,
  PlatformDefinition,
  PlatformId,
  ProblemRecord,
  RecommendationItem,
  SimilarProblemMatch,
} from '@bakacodes/shared';

const rawBaseUrl =
  (import.meta.env.VITE_API_BASE_URL as string | undefined)?.trim() ?? '';
const normalizedRoot = rawBaseUrl.replace(/\/+$/, '');
const API_BASE = normalizedRoot ? `${normalizedRoot}/api/v1` : '/api/v1';

let sessionWriteToken: string | null = null;

export function setWriteToken(token: string | null) {
  sessionWriteToken = token?.trim() ? token.trim() : null;
}

export type WriteAccessMode = 'open' | 'token' | 'restricted';

export interface HealthResponse {
  status: string;
  service: string;
  version: string;
  writeAccessMode?: WriteAccessMode;
}

export class ApiRequestError extends Error {
  constructor(
    public readonly code: string,
    message: string,
    public readonly status: number
  ) {
    super(message);
    this.name = 'ApiRequestError';
  }
}

async function request<T>(path: string, init?: RequestInit): Promise<T> {
  const headers: Record<string, string> = {
    'Content-Type': 'application/json',
  };
  if (sessionWriteToken && init?.method && init.method !== 'GET') {
    headers['Authorization'] = `Bearer ${sessionWriteToken}`;
  }

  const response = await fetch(`${API_BASE}${path}`, {
    ...init,
    headers: {
      ...headers,
      ...init?.headers,
    },
  });

  const payload = (await response.json()) as ApiResponse<T>;

  if (!response.ok || !payload.success) {
    const code = !payload.success ? payload.error.code : 'REQUEST_FAILED';
    const message = !payload.success
      ? payload.error.message
      : `Request failed with status ${response.status}`;
    throw new ApiRequestError(code, message, response.status);
  }

  return payload.data;
}

export interface ProblemCatalogResponse {
  problems: ProblemRecord[];
  pagination: {
    page: number;
    limit: number;
    total: number;
    totalPages: number;
  };
  facets: {
    topics: string[];
    dataStructures: string[];
  };
}

export interface SimilarProblemsResponse {
  source: ProblemRecord;
  matches: SimilarProblemMatch[];
  methodology: string;
}

export interface RecommendationsResponse {
  hasConnectedProfiles: boolean;
  recommendations: RecommendationItem[];
  methodology: string;
}

export const api = {
  getHealth: () => request<HealthResponse>('/health'),

  getPlatforms: () => request<{ platforms: PlatformDefinition[] }>('/platforms'),

  getProfiles: () => request<{ profiles: ConnectedProfile[] }>('/profiles'),

  connectProfile: (platformId: PlatformId, username: string) =>
    request<{ profile: ConnectedProfile }>('/profiles', {
      method: 'POST',
      body: JSON.stringify({ platformId, username }),
    }),

  syncProfile: (id: string) =>
    request<{ profile: ConnectedProfile }>(`/profiles/${encodeURIComponent(id)}/sync`, {
      method: 'POST',
    }),

  deleteProfile: (id: string) =>
    request<{ deletedId: string }>(`/profiles/${encodeURIComponent(id)}`, {
      method: 'DELETE',
    }),

  getProblems: (params: {
    search?: string;
    platform?: string;
    difficulty?: string;
    topic?: string;
    dataStructure?: string;
    sort?: string;
    page?: number;
    limit?: number;
  }) => {
    const qs = new URLSearchParams();
    Object.entries(params).forEach(([k, v]) => {
      if (v !== undefined && v !== '') {
        qs.set(k, String(v));
      }
    });
    return request<ProblemCatalogResponse>(`/problems?${qs.toString()}`);
  },

  getSimilarProblems: (id: string) =>
    request<SimilarProblemsResponse>(`/problems/similar/${encodeURIComponent(id)}`),

  getRecommendations: () => request<RecommendationsResponse>('/recommendations'),

  getAnalyticsOverview: () => request<AnalyticsOverview>('/analytics/overview'),
};
