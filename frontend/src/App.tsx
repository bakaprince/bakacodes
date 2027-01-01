import { useCallback, useEffect, useState } from 'react';
import type {
  AnalyticsOverview,
  ConnectedProfile,
  PlatformDefinition,
  PlatformId,
  RecommendationItem,
} from '@bakacodes/shared';
import { AppShell, type NavSection } from './components/layout/AppShell.js';
import { DashboardView } from './features/dashboard/DashboardView.js';
import { ProfilesView } from './features/profiles/ProfilesView.js';
import { ProblemDiscoveryView } from './features/problems/ProblemDiscoveryView.js';
import { SimilarProblemsView } from './features/problems/SimilarProblemsView.js';
import { RecommendationsView } from './features/recommendations/RecommendationsView.js';
import { AnalyticsView } from './features/analytics/AnalyticsView.js';
import { api, setWriteToken, type WriteAccessMode } from './services/api.js';

export function App() {
  const [activeSection, setActiveSection] = useState<NavSection>('dashboard');
  const [similarProblemId, setSimilarProblemId] = useState<string>('lc-875');

  const [platforms, setPlatforms] = useState<PlatformDefinition[]>([]);
  const [profiles, setProfiles] = useState<ConnectedProfile[]>([]);
  const [analytics, setAnalytics] = useState<AnalyticsOverview | null>(null);
  const [recommendations, setRecommendations] = useState<RecommendationItem[]>([]);
  const [hasConnectedProfiles, setHasConnectedProfiles] = useState(false);
  const [writeAccessMode, setWriteAccessMode] = useState<WriteAccessMode>('open');

  const [isLoading, setIsLoading] = useState(true);
  const [isRefreshing, setIsRefreshing] = useState(false);
  const [globalError, setGlobalError] = useState<string | null>(null);

  const loadAppState = useCallback(async (isInitial = false) => {
    if (isInitial) {
      setIsLoading(true);
    } else {
      setIsRefreshing(true);
    }
    setGlobalError(null);

    try {
      const [healthRes, platRes, profRes, analyticsRes, recRes] = await Promise.all([
        api.getHealth(),
        api.getPlatforms(),
        api.getProfiles(),
        api.getAnalyticsOverview(),
        api.getRecommendations(),
      ]);

      setWriteAccessMode(healthRes.writeAccessMode ?? 'open');
      setPlatforms(platRes.platforms);
      setProfiles(profRes.profiles);
      setAnalytics(analyticsRes);
      setRecommendations(recRes.recommendations);
      setHasConnectedProfiles(recRes.hasConnectedProfiles);
    } catch (err) {
      setGlobalError(
        err instanceof Error
          ? err.message
          : 'Unable to reach BakaCodes API. Ensure the backend Worker is running.'
      );
    } finally {
      setIsLoading(false);
      setIsRefreshing(false);
    }
  }, []);

  useEffect(() => {
    void loadAppState(true);
  }, [loadAppState]);

  const handleConnectProfile = async (platformId: PlatformId, username: string) => {
    await api.connectProfile(platformId, username);
    await loadAppState(false);
  };

  const handleSyncProfile = async (id: string) => {
    await api.syncProfile(id);
    await loadAppState(false);
  };

  const handleDeleteProfile = async (id: string) => {
    await api.deleteProfile(id);
    await loadAppState(false);
  };

  const handleInspectSimilar = (problemId: string) => {
    setSimilarProblemId(problemId);
    setActiveSection('similar');
  };

  return (
    <AppShell
      activeSection={activeSection}
      onNavigate={setActiveSection}
      connectedCount={profiles.length}
      isRefreshing={isRefreshing}
      onRefreshAll={() => void loadAppState(false)}
    >
      {globalError && (
        <div
          role="alert"
          className="mb-6 rounded-md border border-rose-500/30 bg-rose-500/10 px-4 py-3 text-xs text-rose-300"
        >
          {globalError}
        </div>
      )}

      {activeSection === 'dashboard' && (
        <DashboardView
          profiles={profiles}
          analytics={analytics}
          recommendations={recommendations}
          isLoading={isLoading}
          onNavigate={setActiveSection}
          onInspectSimilar={handleInspectSimilar}
        />
      )}

      {activeSection === 'profiles' && (
        <ProfilesView
          platforms={platforms}
          profiles={profiles}
          writeAccessMode={writeAccessMode}
          onSetWriteToken={setWriteToken}
          onConnect={handleConnectProfile}
          onSync={handleSyncProfile}
          onDelete={handleDeleteProfile}
        />
      )}

      {activeSection === 'discover' && (
        <ProblemDiscoveryView onInspectSimilar={handleInspectSimilar} />
      )}

      {activeSection === 'similar' && (
        <SimilarProblemsView
          selectedProblemId={similarProblemId}
          onSelectProblem={setSimilarProblemId}
        />
      )}

      {activeSection === 'recommendations' && (
        <RecommendationsView
          hasConnectedProfiles={hasConnectedProfiles}
          recommendations={recommendations}
          isLoading={isLoading}
          onNavigate={setActiveSection}
          onInspectSimilar={handleInspectSimilar}
        />
      )}

      {activeSection === 'analytics' && (
        <AnalyticsView
          analytics={analytics}
          isLoading={isLoading}
          onNavigate={setActiveSection}
        />
      )}
    </AppShell>
  );
}
