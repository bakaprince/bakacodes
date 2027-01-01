import { useCallback, useEffect, useState } from 'react';
import {
  DEFAULT_USER_PREFERENCES,
  type AnalyticsOverview,
  type AuthUser,
  type ConnectedProfile,
  type PlatformDefinition,
  type PlatformId,
  type ProblemRecord,
  type RecommendationItem,
  type RevisionProblemItem,
  type UpdatePreferencesInput,
  type UserPracticeLevel,
  type UserPreferences,
} from '@bakacodes/shared';
import { AppShell, type NavSection } from './components/layout/AppShell.js';
import { CommandSearchModal } from './components/shared/CommandSearchModal.js';
import { AuthView } from './features/auth/AuthView.js';
import { OnboardingWizard } from './features/onboarding/OnboardingWizard.js';
import { DashboardView } from './features/dashboard/DashboardView.js';
import { ProfilesView } from './features/profiles/ProfilesView.js';
import { ProblemDiscoveryView } from './features/problems/ProblemDiscoveryView.js';
import { SimilarProblemsView } from './features/problems/SimilarProblemsView.js';
import { RecommendationsView } from './features/recommendations/RecommendationsView.js';
import { AnalyticsView } from './features/analytics/AnalyticsView.js';
import { SettingsView } from './features/settings/SettingsView.js';
import {
  api,
  ApiRequestError,
  getSessionToken,
  setSessionToken,
} from './services/api.js';
import { buildScopedAnalytics } from './utils/scope-analytics.js';

export function App() {
  const [authChecking, setAuthChecking] = useState(true);
  const [user, setUser] = useState<AuthUser | null>(null);
  const [needsOnboarding, setNeedsOnboarding] = useState(false);

  const [activeSection, setActiveSection] = useState<NavSection>('dashboard');
  const [platformMode, setPlatformMode] = useState<'all' | PlatformId>('all');
  const [similarProblemId, setSimilarProblemId] = useState<string>('lc-875');
  const [discoveryTopic, setDiscoveryTopic] = useState<string>('');
  const [searchOpen, setSearchOpen] = useState(false);

  const [preferences, setPreferences] = useState<UserPreferences>(
    DEFAULT_USER_PREFERENCES
  );
  const [platforms, setPlatforms] = useState<PlatformDefinition[]>([]);
  const [profiles, setProfiles] = useState<ConnectedProfile[]>([]);
  const [analytics, setAnalytics] = useState<AnalyticsOverview | null>(null);
  const [recommendations, setRecommendations] = useState<RecommendationItem[]>([]);
  const [revisionProblems, setRevisionProblems] = useState<RevisionProblemItem[]>([]);
  const [solvedCatalogProblems, setSolvedCatalogProblems] = useState<ProblemRecord[]>([]);
  const [userLevel, setUserLevel] = useState<UserPracticeLevel>('beginner');
  const [hasConnectedProfiles, setHasConnectedProfiles] = useState(false);

  const [isLoading, setIsLoading] = useState(false);
  const [isRefreshing, setIsRefreshing] = useState(false);
  const [globalError, setGlobalError] = useState<string | null>(null);

  const loadAuthenticatedData = useCallback(async (isInitial = false) => {
    if (isInitial) {
      setIsLoading(true);
    } else {
      setIsRefreshing(true);
    }
    setGlobalError(null);

    try {
      const [platRes, profRes, analyticsRes, recRes] = await Promise.all([
        api.getPlatforms(),
        api.getProfiles(),
        api.getAnalyticsOverview(),
        api.getRecommendations(),
      ]);

      setPlatforms(platRes.platforms);
      setProfiles(profRes.profiles);
      setAnalytics(analyticsRes);
      setRecommendations(recRes.recommendations);
      setRevisionProblems(recRes.revisionProblems);
      setSolvedCatalogProblems(recRes.solvedCatalogProblems);
      setUserLevel(recRes.userLevel);
      setHasConnectedProfiles(recRes.hasConnectedProfiles);
    } catch (err) {
      if (err instanceof ApiRequestError && err.status === 401) {
        setSessionToken(null);
        setUser(null);
        return;
      }
      setGlobalError(
        err instanceof Error ? err.message : 'Unable to reach BakaCodes API.'
      );
    } finally {
      setIsLoading(false);
      setIsRefreshing(false);
    }
  }, []);

  // Restore session on mount if token exists
  useEffect(() => {
    const token = getSessionToken();
    if (!token) {
      setAuthChecking(false);
      return;
    }

    api
      .getMe()
      .then(async (meRes) => {
        setUser(meRes.user);
        setPreferences(meRes.preferences);
        await loadAuthenticatedData(true);
      })
      .catch(() => {
        setSessionToken(null);
        setUser(null);
      })
      .finally(() => {
        setAuthChecking(false);
      });
  }, [loadAuthenticatedData]);

  const handleLogin = async (username: string, password: string) => {
    const res = await api.login(username, password);
    setSessionToken(res.token);
    setUser(res.user);
    setPreferences(res.preferences);
    setNeedsOnboarding(false);
    await loadAuthenticatedData(true);
  };

  const handleSignup = async (username: string, password: string) => {
    const res = await api.signup(username, password);
    setSessionToken(res.token);
    setUser(res.user);
    setPreferences(res.preferences);
    setNeedsOnboarding(true);
    await loadAuthenticatedData(true);
  };

  const handleLogout = async () => {
    try {
      await api.logout();
    } catch {
      // Ignore logout network errors
    }
    setSessionToken(null);
    setUser(null);
    setProfiles([]);
    setAnalytics(null);
    setRecommendations([]);
    setNeedsOnboarding(false);
    setActiveSection('dashboard');
  };

  const handleUpdatePreferences = async (patch: UpdatePreferencesInput) => {
    setPreferences((prev) => ({ ...prev, ...patch }));
    const res = await api.updatePreferences(patch);
    setPreferences(res.preferences);
  };

  const handleConnectProfile = async (platformId: PlatformId, username: string) => {
    const res = await api.connectProfile(platformId, username);
    await loadAuthenticatedData(false);
    return res.profile;
  };

  const handleSyncProfile = async (id: string) => {
    await api.syncProfile(id);
    await loadAuthenticatedData(false);
  };

  const handleDeleteProfile = async (id: string) => {
    await api.deleteProfile(id);
    await loadAuthenticatedData(false);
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

  if (authChecking) {
    return (
      <div className="min-h-screen bg-[#F4F1EA] flex items-center justify-center font-mono text-[13px] text-[#5C5E63]">
        Restoring session…
      </div>
    );
  }

  if (!user) {
    return <AuthView onLogin={handleLogin} onSignup={handleSignup} />;
  }

  if (needsOnboarding) {
    return (
      <OnboardingWizard
        username={user.username}
        platforms={platforms}
        onConnectPlatform={handleConnectProfile}
        onComplete={() => setNeedsOnboarding(false)}
      />
    );
  }

  const scopedProfiles =
    platformMode === 'all'
      ? profiles
      : profiles.filter((p) => p.platformId === platformMode);
  const scopedAnalytics = buildScopedAnalytics(profiles, analytics, platformMode);
  const scopedRecommendations =
    platformMode === 'all'
      ? recommendations
      : recommendations.filter((r) => r.problem.platformId === platformMode);
  const scopedRevision =
    platformMode === 'all'
      ? revisionProblems
      : revisionProblems.filter((r) => r.platformId === platformMode);

  return (
    <>
      <AppShell
        user={user}
        activeSection={activeSection}
        platformMode={platformMode}
        onSelectPlatformMode={setPlatformMode}
        onNavigate={setActiveSection}
        onOpenSearch={() => setSearchOpen(true)}
        onLogout={() => void handleLogout()}
        profiles={profiles}
        isRefreshing={isRefreshing}
        onRefreshAll={() => void loadAuthenticatedData(false)}
      >
        {globalError && (
          <div
            role="alert"
            className="mb-6 rounded-[12px] border border-[#DC2626]/30 bg-[#FEE2E2] px-4 py-3 text-[12px] text-[#B91C1C]"
          >
            {globalError}
          </div>
        )}

        {activeSection === 'dashboard' && (
          <DashboardView
            user={user}
            platformMode={platformMode}
            profiles={scopedProfiles}
            analytics={scopedAnalytics}
            recommendations={scopedRecommendations}
            preferences={preferences}
            isLoading={isLoading}
            onNavigate={setActiveSection}
            onInspectSimilar={handleInspectSimilar}
            onUpdatePreferences={handleUpdatePreferences}
          />
        )}

        {activeSection === 'profiles' && (
          <ProfilesView
            platforms={platforms}
            profiles={scopedProfiles}
            onConnect={async (pid, uname) => {
              await handleConnectProfile(pid, uname);
            }}
            onSync={handleSyncProfile}
            onDelete={handleDeleteProfile}
          />
        )}

        {activeSection === 'discover' && (
          <ProblemDiscoveryView
            initialTopic={discoveryTopic}
            platformMode={platformMode}
            solvedProblemIds={solvedCatalogProblems.map((p) => p.id)}
            tableDensity={preferences.tableDensity}
            onInspectSimilar={handleInspectSimilar}
          />
        )}

        {activeSection === 'similar' && (
          <SimilarProblemsView
            selectedProblemId={similarProblemId}
            solvedCatalogProblems={solvedCatalogProblems}
            onSelectProblem={setSimilarProblemId}
          />
        )}

        {activeSection === 'recommendations' && (
          <RecommendationsView
            hasConnectedProfiles={hasConnectedProfiles}
            userLevel={userLevel}
            profiles={scopedProfiles}
            recommendations={scopedRecommendations}
            revisionProblems={scopedRevision}
            isLoading={isLoading}
            onNavigate={setActiveSection}
            onInspectSimilar={handleInspectSimilar}
          />
        )}

        {activeSection === 'analytics' && (
          <AnalyticsView
            analytics={scopedAnalytics}
            isLoading={isLoading}
            onNavigate={setActiveSection}
          />
        )}

        {activeSection === 'settings' && (
          <SettingsView
            user={user}
            preferences={preferences}
            onUpdatePreferences={handleUpdatePreferences}
            onLogout={() => void handleLogout()}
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
