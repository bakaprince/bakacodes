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
import { AppBootSkeleton } from './components/shared/Skeleton.js';
import { NotFoundView } from './components/shared/NotFoundView.js';
import { PrivacyView } from './components/shared/PrivacyView.js';
import { CommandSearchModal } from './components/shared/CommandSearchModal.js';
import { AuthView } from './features/auth/AuthView.js';
import { AccountDeletedView } from './features/auth/AccountDeletedView.js';
import { OnboardingWizard } from './features/onboarding/OnboardingWizard.js';
import { DashboardView } from './features/dashboard/DashboardView.js';
import { ProfilesView } from './features/profiles/ProfilesView.js';
import { ProblemSheetsView } from './features/sheets/ProblemSheetsView.js';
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

const SECTION_TO_PATH: Record<NavSection, string> = {
  dashboard: '/',
  discover: '/sheets',
  similar: '/similar',
  recommendations: '/queue',
  analytics: '/analytics',
  profiles: '/profiles',
  settings: '/settings',
};

const PATH_TO_SECTION: Record<string, NavSection> = {
  '/': 'dashboard',
  '/index.html': 'dashboard',
  '/dashboard': 'dashboard',
  '/sheets': 'discover',
  '/similar': 'similar',
  '/queue': 'recommendations',
  '/analytics': 'analytics',
  '/profiles': 'profiles',
  '/settings': 'settings',
};

function resolveRouteState(): {
  section: NavSection;
  notFound: boolean;
  privacy: boolean;
} {
  if (typeof window === 'undefined') {
    return { section: 'dashboard', notFound: false, privacy: false };
  }
  const normalized = window.location.pathname.replace(/\/+$/, '') || '/';
  if (normalized === '/privacy') {
    return { section: 'dashboard', notFound: false, privacy: true };
  }
  const section = PATH_TO_SECTION[normalized];
  if (section) {
    return { section, notFound: false, privacy: false };
  }
  return { section: 'dashboard', notFound: true, privacy: false };
}

const exchangedOAuthCodes = new Set<string>();

export function App() {
  const initialRoute = resolveRouteState();
  const [isPrivacyPage, setIsPrivacyPage] = useState(initialRoute.privacy);
  const [isNotFound, setIsNotFound] = useState(initialRoute.notFound);
  const [accountDeletedScreen, setAccountDeletedScreen] = useState(false);
  const [isLoggingOut, setIsLoggingOut] = useState(false);
  const [authChecking, setAuthChecking] = useState(true);
  const [isExchangingOAuth, setIsExchangingOAuth] = useState(false);
  const [authError, setAuthError] = useState<string | null>(null);
  const [user, setUser] = useState<AuthUser | null>(null);
  const [needsOnboarding, setNeedsOnboarding] = useState(false);

  const [activeSection, setActiveSection] = useState<NavSection>(
    initialRoute.section
  );
  const [platformMode, setPlatformMode] = useState<'all' | PlatformId>('all');
  const [similarProblemId, setSimilarProblemId] = useState<string>('lc-875');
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
      setPlatformMode((prev) =>
        prev === 'all' || profRes.profiles.some((p) => p.platformId === prev)
          ? prev
          : 'all'
      );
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

  const navigateToSection = useCallback((section: NavSection) => {
    setIsNotFound(false);
    setActiveSection((prev) => {
      const targetPath = SECTION_TO_PATH[section];
      if (prev === section && window.location.pathname === targetPath) {
        return prev;
      }
      window.history.pushState({ section }, '', targetPath);
      return section;
    });
  }, []);

  // Sync browser Back/Forward buttons with clean path URLs
  useEffect(() => {
    if (!isNotFound && window.location.hash) {
      window.history.replaceState(
        { section: activeSection },
        '',
        SECTION_TO_PATH[activeSection]
      );
    }

    const handlePopState = (e: PopStateEvent) => {
      const stateSection = e.state?.section as NavSection | undefined;
      if (stateSection && SECTION_TO_PATH[stateSection]) {
        setIsNotFound(false);
        setActiveSection(stateSection);
        return;
      }
      const next = resolveRouteState();
      setIsPrivacyPage(next.privacy);
      setIsNotFound(next.notFound);
      setActiveSection(next.section);
    };

    window.addEventListener('popstate', handlePopState);
    return () => window.removeEventListener('popstate', handlePopState);
  }, []);

  // Handle Google OAuth callback (popup or full-page) and restore existing session on mount
  useEffect(() => {
    const completeOAuthExchange = (code: string) => {
      if (exchangedOAuthCodes.has(code)) return;
      exchangedOAuthCodes.add(code);

      setAuthError(null);
      setIsExchangingOAuth(true);
      setAuthChecking(false);
      api
        .exchangeGoogleCode(code)
        .then(async (res) => {
          setSessionToken(res.token);
          setUser(res.user);
          setPreferences(res.preferences);
          setNeedsOnboarding(Boolean(res.isNewUser));
          await loadAuthenticatedData(true);
        })
        .catch((err) => {
          setSessionToken(null);
          setUser(null);
          setAuthError(
            err instanceof Error ? err.message : 'Google sign-in failed.'
          );
        })
        .finally(() => {
          setIsExchangingOAuth(false);
        });
    };

    const handlePopupMessage = (event: MessageEvent) => {
      if (event.origin !== window.location.origin) return;
      const payload = event.data as
        | { type?: string; code?: string; error?: string }
        | null;
      if (!payload) return;
      if (payload.type === 'BAKACODES_OAUTH_CODE' && payload.code) {
        completeOAuthExchange(payload.code);
      } else if (payload.type === 'BAKACODES_OAUTH_ERROR' && payload.error) {
        setAuthError(payload.error);
      }
    };

    window.addEventListener('message', handlePopupMessage);

    const params = new URLSearchParams(window.location.search);
    const oauthCode = params.get('oauth_code');
    const oauthError = params.get('auth_error');
    const isPopupCallback = params.get('oauth_popup') === '1';

    if (isPopupCallback && window.opener && !window.opener.closed) {
      if (oauthCode) {
        window.opener.postMessage(
          { type: 'BAKACODES_OAUTH_CODE', code: oauthCode },
          window.location.origin
        );
      } else if (oauthError) {
        window.opener.postMessage(
          { type: 'BAKACODES_OAUTH_ERROR', error: oauthError },
          window.location.origin
        );
      }
      window.close();
      return () => window.removeEventListener('message', handlePopupMessage);
    }

    if (oauthCode || oauthError) {
      window.history.replaceState({ section: 'dashboard' }, '', '/');
    }

    if (oauthError) {
      setAuthError(oauthError);
      setAuthChecking(false);
      return () => window.removeEventListener('message', handlePopupMessage);
    }

    if (oauthCode) {
      completeOAuthExchange(oauthCode);
      return () => window.removeEventListener('message', handlePopupMessage);
    }

    const token = getSessionToken();
    if (!token) {
      setAuthChecking(false);
      return () => window.removeEventListener('message', handlePopupMessage);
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

    return () => window.removeEventListener('message', handlePopupMessage);
  }, [loadAuthenticatedData]);

  const handleLogout = async () => {
    setIsLoggingOut(true);
    try {
      await Promise.all([
        api.logout().catch(() => undefined),
        new Promise((r) => window.setTimeout(r, 220)),
      ]);
    } finally {
      setSessionToken(null);
      setUser(null);
      setProfiles([]);
      setAnalytics(null);
      setRecommendations([]);
      setNeedsOnboarding(false);
      setActiveSection('dashboard');
      window.history.replaceState({ section: 'dashboard' }, '', '/');
      setIsLoggingOut(false);
    }
  };

  const handleDeleteAccount = async () => {
    await api.deleteAccount();
    setSessionToken(null);
    setUser(null);
    setProfiles([]);
    setAnalytics(null);
    setRecommendations([]);
    setRevisionProblems([]);
    setSolvedCatalogProblems([]);
    setNeedsOnboarding(false);
    setActiveSection('dashboard');
    setAccountDeletedScreen(true);
  };

  const handleCompleteProfile = async (input: {
    firstName: string;
    lastName: string;
    username: string;
  }) => {
    const res = await api.completeProfile(input);
    setUser(res.user);
  };

  const handleCompleteOnboarding = async () => {
    const res = await api.completeOnboarding();
    setUser(res.user);
    setNeedsOnboarding(false);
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
    navigateToSection('similar');
  };

  const handleSelectProblemFromSearch = (problem: ProblemRecord) => {
    setSimilarProblemId(problem.id);
    navigateToSection('similar');
  };

  const handleSelectTopicFromSearch = (_topic: string) => {
    navigateToSection('discover');
  };

  if (isPrivacyPage) {
    return (
      <PrivacyView
        onGoHome={() => {
          window.history.replaceState({ section: 'dashboard' }, '', '/');
          setActiveSection('dashboard');
          setIsPrivacyPage(false);
        }}
      />
    );
  }

  if (isNotFound) {
    return (
      <NotFoundView
        onGoHome={() => {
          window.history.replaceState({ section: 'dashboard' }, '', '/');
          setActiveSection('dashboard');
          setIsNotFound(false);
        }}
      />
    );
  }

  if (accountDeletedScreen) {
    return <AccountDeletedView onFinish={() => setAccountDeletedScreen(false)} />;
  }

  if (authChecking) {
    return <AppBootSkeleton />;
  }

  if (!user) {
    return (
      <AuthView
        initialError={authError}
        isExchanging={isExchangingOAuth}
        onOpenPrivacy={() => {
          window.history.pushState({ section: 'privacy' }, '', '/privacy');
          setIsPrivacyPage(true);
        }}
      />
    );
  }

  if (needsOnboarding || !user.onboardingCompleted) {
    return (
      <div
        className={`transition-opacity duration-200 ${
          isLoggingOut ? 'opacity-0' : 'opacity-100'
        }`}
      >
        <OnboardingWizard
          user={user}
          platforms={platforms}
          onCompleteProfile={handleCompleteProfile}
          onConnectPlatform={handleConnectProfile}
          onComplete={handleCompleteOnboarding}
          onLogout={() => void handleLogout()}
        />
      </div>
    );
  }

  const connectedPlatformIds = Array.from(
    new Set(profiles.map((p) => p.platformId))
  );
  const scopedProfiles =
    platformMode === 'all'
      ? profiles
      : profiles.filter((p) => p.platformId === platformMode);
  const scopedAnalytics = buildScopedAnalytics(profiles, analytics, platformMode);
  const scopedRecommendations = (
    connectedPlatformIds.length > 0
      ? recommendations.filter((r) =>
          connectedPlatformIds.includes(r.problem.platformId)
        )
      : recommendations
  ).filter(
    (r) => platformMode === 'all' || r.problem.platformId === platformMode
  );
  const scopedRevision = (
    connectedPlatformIds.length > 0
      ? revisionProblems.filter((r) =>
          connectedPlatformIds.includes(r.platformId)
        )
      : revisionProblems
  ).filter((r) => platformMode === 'all' || r.platformId === platformMode);

  return (
    <div
      className={`transition-opacity duration-200 ${
        isLoggingOut ? 'opacity-0' : 'opacity-100'
      }`}
    >
      <AppShell
        user={user}
        activeSection={activeSection}
        platformMode={platformMode}
        onSelectPlatformMode={setPlatformMode}
        onNavigate={navigateToSection}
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
            onNavigate={navigateToSection}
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
          <ProblemSheetsView tableDensity={preferences.tableDensity} />
        )}

        {activeSection === 'similar' && (
          <SimilarProblemsView
            selectedProblemId={similarProblemId}
            connectedPlatformIds={connectedPlatformIds}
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
            onNavigate={navigateToSection}
            onInspectSimilar={handleInspectSimilar}
          />
        )}

        {activeSection === 'analytics' && (
          <AnalyticsView
            analytics={scopedAnalytics}
            isLoading={isLoading}
            onNavigate={navigateToSection}
          />
        )}

        {activeSection === 'settings' && (
          <SettingsView
            user={user}
            preferences={preferences}
            platforms={platforms}
            profiles={profiles}
            onUpdatePreferences={handleUpdatePreferences}
            onUpdateProfile={handleCompleteProfile}
            onConnectPlatform={handleConnectProfile}
            onDeleteProfile={handleDeleteProfile}
            onLogout={() => void handleLogout()}
            onDeleteAccount={handleDeleteAccount}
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
    </div>
  );
}
