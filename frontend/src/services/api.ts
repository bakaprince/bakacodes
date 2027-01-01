import type {
  AnalyticsOverview,
  ApiResponse,
  AuthUser,
  ConnectedProfile,
  PlatformDefinition,
  PlatformId,
  PracticeSheetWithProgress,
  ProblemRecord,
  RecommendationItem,
  RevisionProblemItem,
  SheetId,
  SimilarProblemMatch,
  UpdatePreferencesInput,
  UserPracticeLevel,
  UserPreferences,
} from '@bakacodes/shared';

const rawBaseUrl =
  (import.meta.env.VITE_API_BASE_URL as string | undefined)?.trim() ?? '';
const normalizedRoot = rawBaseUrl.replace(/\/+$/, '');
const API_BASE = normalizedRoot ? `${normalizedRoot}/api/v1` : '/api/v1';

const TOKEN_STORAGE_KEY = 'bakacodes_session_token';

export function getSessionToken(): string | null {
  try {
    return sessionStorage.getItem(TOKEN_STORAGE_KEY);
  } catch {
    return null;
  }
}

export function setSessionToken(token: string | null) {
  try {
    if (token && token.trim()) {
      sessionStorage.setItem(TOKEN_STORAGE_KEY, token.trim());
    } else {
      sessionStorage.removeItem(TOKEN_STORAGE_KEY);
    }
  } catch {
    // Ignore storage restriction
  }
}

export interface HealthResponse {
  status: string;
  service: string;
  version: string;
  authRequired?: boolean;
}

export interface AuthSessionResponse {
  user: AuthUser;
  token: string;
  preferences: UserPreferences;
  isNewUser?: boolean;
}

export interface AuthMeResponse {
  user: AuthUser;
  preferences: UserPreferences;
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

  const token = getSessionToken();
  if (token) {
    headers['Authorization'] = `Bearer ${token}`;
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
  userLevel: UserPracticeLevel;
  recommendations: RecommendationItem[];
  revisionProblems: RevisionProblemItem[];
  solvedCatalogProblems: ProblemRecord[];
  methodology: string;
}

export const api = {
  getHealth: () => request<HealthResponse>('/health'),

  getGoogleAuthUrl: (mode: 'page' | 'popup' = 'page') => {
    const origin =
      typeof window !== 'undefined' ? window.location.origin : '';
    return `${API_BASE}/auth/google/start?origin=${encodeURIComponent(origin)}&mode=${mode}`;
  },

  exchangeGoogleCode: (code: string) =>
    request<AuthSessionResponse>('/auth/google/exchange', {
      method: 'POST',
      body: JSON.stringify({ code }),
    }),

  logout: () =>
    request<{ loggedOut: boolean }>('/auth/logout', {
      method: 'POST',
    }),

  getMe: () => request<AuthMeResponse>('/auth/me'),

  checkUsernameAvailable: (username: string) =>
    request<{ available: boolean; reason?: string }>(
      `/auth/username-available?username=${encodeURIComponent(username)}`
    ),

  completeProfile: (input: {
    firstName: string;
    lastName: string;
    username: string;
  }) =>
    request<{ user: AuthUser }>('/auth/profile', {
      method: 'PATCH',
      body: JSON.stringify(input),
    }),

  completeOnboarding: () =>
    request<{ user: AuthUser }>('/auth/onboarding-complete', {
      method: 'POST',
    }),

  deleteAccount: () =>
    request<{ deleted: boolean }>('/auth/account', {
      method: 'DELETE',
    }),

  updatePreferences: (patch: UpdatePreferencesInput) =>
    request<{ preferences: UserPreferences }>('/auth/preferences', {
      method: 'PATCH',
      body: JSON.stringify(patch),
    }),

  getPlatforms: () => request<{ platforms: PlatformDefinition[] }>('/platforms'),

  getProfiles: () => request<{ profiles: ConnectedProfile[] }>('/profiles'),

  validateProfileHandle: (platformId: PlatformId, input: string) =>
    request<{
      valid: boolean;
      handle?: string;
      displayName?: string;
      profileUrl?: string;
      linkOnly?: boolean;
      error?: string;
    }>(
      `/profiles/validate?platformId=${encodeURIComponent(platformId)}&input=${encodeURIComponent(input)}`
    ),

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
    platforms?: string;
    difficulty?: string;
    topic?: string;
    dataStructure?: string;
    excludeIds?: string;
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

  getSheets: () =>
    request<{ sheets: PracticeSheetWithProgress[] }>('/sheets'),

  toggleSheetProgress: (sheetId: SheetId, problemKey: string, completed: boolean) =>
    request<{ sheetId: SheetId; problemKey: string; completed: boolean }>(
      '/sheets/progress',
      {
        method: 'POST',
        body: JSON.stringify({ sheetId, problemKey, completed }),
      }
    ),

  getRecommendations: () => request<RecommendationsResponse>('/recommendations'),

  getAnalyticsOverview: () => request<AnalyticsOverview>('/analytics/overview'),
};
