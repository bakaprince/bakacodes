import { useCallback, useEffect, useState } from 'react';
import type {
  AnalyticsOverview,
  ConnectedProfile,
  PlatformDefinition,
  PlatformId,
  ProblemRecord,
  RecommendationItem,
} from '@bakacodes/shared';
import { AppShell, type NavSection } from './components/layout/AppShell.js';
import { CommandSearchModal } from './components/shared/CommandSearchModal.js';
import { DashboardView } from './features/dashboard/DashboardView.js';
import { ProfilesView } from './features/profiles/ProfilesView.js';
import { ProblemDiscoveryView } from './features/problems/ProblemDiscoveryView.js';
import { SimilarProblemsView } from './features/problems/SimilarProblemsView.js';
import { RecommendationsView } from './features/recommendations/RecommendationsView.js';
import { AnalyticsView } from './features/analytics/AnalyticsView.js';
import { SettingsView, type TableDensity } from './features/settings/SettingsView.js';
import { api, setWriteToken, type WriteAccessMode } from './services/api.js';

export function App() {
  const [activeSection, setActiveSection] = useState<NavSection>('dashboard');
  const [similarProblemId, setSimilarProblemId] = useState<string>('lc-875');
  const [discoveryTopic, setDiscoveryTopic] = useState<string>('');
  const [searchOpen, setSearchOpen] = useState(false);

  const [weeklyGoal, setWeeklyGoal] = useState<number>(() => {
    const saved = localStorage.getItem('bakacodes_weekly_goal');
    const parsed = saved ? Number(saved) : 15;
    return Number.isFinite(parsed) && parsed >= 5 && parsed <= 35 ? parsed : 15;
  });

  const [tableDensity, setTableDensity] = useState<TableDensity>(() => {
    const saved = localStorage.getItem('bakacodes_table_density');
    return saved === 'compact' ? 'compact' : 'comfortable';
  });

  const [platforms, setPlatforms] = useState<PlatformDefinition[]>([]);
  const [profiles, setProfiles] = useState<ConnectedProfile[]>([]);
  const [analytics, setAnalytics] = useState<AnalyticsOverview | null>(null);
  const [recommendations, setRecommendations] = useState<RecommendationItem[]>([]);
  const [hasConnectedProfiles, setHasConnectedProfiles] = useState(false);
  const [writeAccessMode, setWriteAccessMode] = useState<WriteAccessMode>('open');

  const [isLoading, setIsLoading] = useState(true);
  const [isRefreshing, setIsRefreshing] = useState(false);
  const [globalError, setGlobalError] = useState<string | null>(null);

  const handleChangeWeeklyGoal = (goal: number) => {
    setWeeklyGoal(goal);
    localStorage.setItem('bakacodes_weekly_goal', String(goal));
  };

  const handleChangeTableDensity = (density: TableDensity) => {
    setTableDensity(density);
    localStorage.setItem('bakacodes_table_density', density);
  };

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
          : 'Unable to reach BakaCodes API.'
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

  const handleSelectProblemFromSearch = (problem: ProblemRecord) => {
    setSimilarProblemId(problem.id);
    setActiveSection('similar');
  };

  const handleSelectTopicFromSearch = (topic: string) => {
    setDiscoveryTopic(topic);
    setActiveSection('discover');
  };

  return (
    <>
      <AppShell
        activeSection={activeSection}
        onNavigate={setActiveSection}
        onOpenSearch={() => setSearchOpen(true)}
        profiles={profiles}
        isRefreshing={isRefreshing}
        onRefreshAll={() => void loadAppState(false)}
      >
        {globalError && (
          <div
            role="alert"
            className="mb-6 rounded-[6px] border border-[#F87171]/30 bg-[#F87171]/10 px-4 py-3 text-[12px] text-[#F87171]"
          >
            {globalError}
          </div>
        )}

        {activeSection === 'dashboard' && (
          <DashboardView
            profiles={profiles}
            analytics={analytics}
            recommendations={recommendations}
            weeklyGoal={weeklyGoal}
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
          <ProblemDiscoveryView
            initialTopic={discoveryTopic}
            tableDensity={tableDensity}
            onInspectSimilar={handleInspectSimilar}
          />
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
            profiles={profiles}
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

        {activeSection === 'settings' && (
          <SettingsView
            weeklyGoal={weeklyGoal}
            onChangeWeeklyGoal={handleChangeWeeklyGoal}
            tableDensity={tableDensity}
            onChangeTableDensity={handleChangeTableDensity}
            writeAccessMode={writeAccessMode}
          />
        )}
      </AppShell>

      <CommandSearchModal
        open={searchOpen}
        onClose={() => setSearchOpen(false)}
        onSelectProblem={handleSelectProblemFromSearch}
        onFindSimilar={handleInspectSimilar}
        onSelectTopic={handleSelectTopicFromSearch}
      />
    </>
  );
}
