export type PlatformId =
  | 'codeforces'
  | 'leetcode'
  | 'atcoder'
  | 'codechef'
  | 'geeksforgeeks'
  | 'hackerrank';

export type DataFreshness =
  | 'live'
  | 'cached'
  | 'stale'
  | 'historical'
  | 'unavailable';

export type ConnectionStatus =
  | 'connected'
  | 'linked'
  | 'syncing'
  | 'stale'
  | 'error'
  | 'disconnected';

export interface PlatformCapabilities {
  profile: boolean;
  rating: boolean;
  maxRating: boolean;
  solvedCount: boolean;
  submissions: boolean;
  contests: boolean;
  recentActivity: boolean;
  ratingHistory: boolean;
  problemCatalog: boolean;
}

export interface PlatformDefinition {
  id: PlatformId;
  name: string;
  shortName: string;
  baseUrl: string;
  supported: boolean;
  linkOnly: boolean;
  integrationMethod: string;
  limitationNote: string | null;
  capabilities: PlatformCapabilities;
}

export interface PlatformStatistics {
  connectedProfileId: string;
  rating: number | null;
  maxRating: number | null;
  rankLabel: string | null;
  solvedCount: number | null;
  easySolved: number | null;
  mediumSolved: number | null;
  hardSolved: number | null;
  submissionCount: number | null;
  contestCount: number | null;
  fetchedAt: string;
  freshness: DataFreshness;
}

export interface RatingPoint {
  contestId: string;
  contestName: string;
  rating: number;
  rank: number | null;
  timestamp: string;
}

export interface PlatformActivity {
  id: string;
  platformId: PlatformId;
  problemId: string | null;
  problemTitle: string;
  problemUrl: string | null;
  verdict: string;
  language: string | null;
  difficulty: string | null;
  topics: string[];
  submittedAt: string;
}

export interface ConnectedProfile {
  id: string;
  platformId: PlatformId;
  username: string;
  displayName: string | null;
  profileUrl: string;
  avatarUrl: string | null;
  connectionStatus: ConnectionStatus;
  lastSyncedAt: string | null;
  lastError: string | null;
  isDemo: boolean;
  createdAt: string;
  statistics: PlatformStatistics | null;
  ratingHistory: RatingPoint[];
  recentActivity: PlatformActivity[];
}

export interface SyncLogEntry {
  id: string;
  connectedProfileId: string;
  status: 'success' | 'failed';
  startedAt: string;
  completedAt: string | null;
  errorCode: string | null;
  errorMessage: string | null;
}
