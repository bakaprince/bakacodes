import { useState } from 'react';
import {
  ArrowDown,
  ArrowRight,
  ArrowUp,
  ArrowUpRight,
  ChevronLeft,
  ChevronRight,
  ExternalLink,
  Eye,
  EyeOff,
  GitCompareArrows,
  Plus,
  SlidersHorizontal,
} from 'lucide-react';
import {
  SEED_PROBLEMS,
  type AnalyticsOverview,
  type AuthUser,
  type ConnectedProfile,
  type DashboardSectionId,
  type RecommendationItem,
  type UpdatePreferencesInput,
  type UserPreferences,
} from '@bakacodes/shared';
import type { NavSection } from '../../components/layout/AppShell.js';
import { PlatformDotLabel } from '../../components/icons/platforms/PlatformIcon.js';
import { DifficultyBadge } from '../../components/shared/StatusBadge.js';

interface DashboardViewProps {
  user: AuthUser;
  platformMode: 'all' | ConnectedProfile['platformId'];
  profiles: ConnectedProfile[];
  analytics: AnalyticsOverview | null;
  recommendations: RecommendationItem[];
  preferences: UserPreferences;
  isLoading: boolean;
  onNavigate: (section: NavSection) => void;
  onInspectSimilar: (problemId: string) => void;
  onUpdatePreferences: (patch: UpdatePreferencesInput) => Promise<void>;
}

const SECTION_LABELS: Record<DashboardSectionId, string> = {
  bento: '2×2 Metrics Bento',
  queue: 'Recommended Queue',
  calendar: 'Practice Days Calendar',
  timeline: 'Recent Timeline',
};

export function DashboardView({
  user,
  platformMode,
  profiles,
  analytics,
  recommendations,
  preferences,
  isLoading,
  onNavigate,
  onInspectSimilar,
  onUpdatePreferences,
}: DashboardViewProps) {
  const [selectedQueueIdx, setSelectedQueueIdx] = useState(0);
  const [calendarOffset, setCalendarOffset] = useState(0);
  const [customizing, setCustomizing] = useState(false);

  const weeklyGoal = preferences.weeklyGoal;
  const hiddenSet = new Set(preferences.hiddenSections);

  const toggleSectionVisibility = (id: DashboardSectionId) => {
    const next = hiddenSet.has(id)
      ? preferences.hiddenSections.filter((s) => s !== id)
      : [...preferences.hiddenSections, id];
    void onUpdatePreferences({ hiddenSections: next });
  };

  const moveSection = (id: DashboardSectionId, direction: -1 | 1) => {
    const order = [...preferences.sectionOrder];
    const idx = order.indexOf(id);
    if (idx === -1) return;
    const target = idx + direction;
    if (target < 0 || target >= order.length) return;
    [order[idx], order[target]] = [order[target]!, order[idx]!];
    void onUpdatePreferences({ sectionOrder: order });
  };

  if (isLoading) {
    return (
      <div className="grid grid-cols-1 xl:grid-cols-12 gap-5">
        <div className="xl:col-span-8 space-y-5">
          <div className="h-[180px] rounded-[20px] bg-[#FAF8F3] border border-[#E7E2D8] animate-pulse" />
          <div className="h-[220px] rounded-[20px] bg-[#FAF8F3] border border-[#E7E2D8] animate-pulse" />
        </div>
        <div className="xl:col-span-4 h-[420px] rounded-[20px] bg-[#FAF8F3] border border-[#E7E2D8] animate-pulse" />
      </div>
    );
  }

  const scopedCatalogStarter =
    platformMode === 'all'
      ? SEED_PROBLEMS
      : SEED_PROBLEMS.filter((p) => p.platformId === platformMode);

  const queueItems =
    recommendations.length > 0
      ? recommendations.slice(0, 4).map((r) => ({
          problem: r.problem,
          subtitle: r.headline,
          reasons: r.reasons,
          badge: r.problem.expectedTimeComplexity,
        }))
      : scopedCatalogStarter.slice(0, 4).map((p) => ({
          problem: p,
          subtitle: p.algorithms[0] ?? 'Core DSA',
          reasons: [p.summary],
          badge: p.expectedTimeComplexity,
        }));

  const activeItem = queueItems[selectedQueueIdx] ?? queueItems[0];

  const now = new Date();
  const displayDate = new Date(
    Date.UTC(now.getUTCFullYear(), now.getUTCMonth() + calendarOffset, 1)
  );
  const monthLabel = displayDate.toLocaleDateString('en-US', {
    month: 'long',
    year: 'numeric',
    timeZone: 'UTC',
  });
  const year = displayDate.getUTCFullYear();
  const month = displayDate.getUTCMonth();
  const daysInMonth = new Date(Date.UTC(year, month + 1, 0)).getUTCDate();
  const firstWeekday = (displayDate.getUTCDay() + 6) % 7;

  const activeDates = new Set(
    (analytics?.activityTimeline ?? []).map((pt) => pt.date)
  );
  const todayIso = now.toISOString().slice(0, 10);

  const recentTimeline = profiles
    .flatMap((p) => p.recentActivity)
    .sort((a, b) => b.submittedAt.localeCompare(a.submittedAt))
    .slice(0, 4);

  const sevenDaysAgo = Date.now() - 7 * 24 * 60 * 60 * 1000;
  const weeklyAccepted = profiles
    .flatMap((p) => p.recentActivity)
    .filter((a) => {
      const v = a.verdict.toUpperCase();
      return (v === 'OK' || v === 'AC') && new Date(a.submittedAt).getTime() >= sevenDaysAgo;
    }).length;

  const weeklyPct = Math.min(100, Math.round((weeklyAccepted / Math.max(1, weeklyGoal)) * 100));

  const activityBars = (analytics?.activityTimeline ?? []).slice(-7);
  const maxBar = Math.max(1, ...activityBars.map((b) => b.submissions));
  const ratingPts = analytics?.ratingSeries[0]?.points.slice(-10) ?? [];

  const mainSectionsOrder = preferences.sectionOrder.filter(
    (s): s is 'bento' | 'queue' => (s === 'bento' || s === 'queue') && !hiddenSet.has(s)
  );
  const railSectionsOrder = preferences.sectionOrder.filter(
    (s): s is 'calendar' | 'timeline' =>
      (s === 'calendar' || s === 'timeline') && !hiddenSet.has(s)
  );

  return (
    <div className="space-y-4">
      {/* Greeting Header + Customize Trigger */}
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <h1 className="text-[26px] sm:text-[30px] font-semibold tracking-[-0.02em] text-[#141517]">
            Welcome back, @{user.username}
          </h1>
          <p className="mt-1 text-[13px] text-[#5C5E63]">
            {profiles.length === 0
              ? 'Connect a public Codeforces, LeetCode, or AtCoder handle to activate live telemetry.'
              : `${profiles.length} connected platform(s) · ${
                  analytics?.totalSolved !== null && analytics?.totalSolved !== undefined
                    ? `${analytics.totalSolved.toLocaleString('en-US')} verified solved`
                    : 'sync active'
                }`}
          </p>
        </div>
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => setCustomizing((c) => !c)}
            className={`inline-flex h-[34px] items-center gap-1.5 rounded-full px-3.5 text-[12px] font-medium transition-colors ${
              customizing
                ? 'bg-[#141517] text-[#FAF8F3]'
                : 'border border-[#DDD7CB] bg-[#FAF8F3] text-[#141517] hover:bg-[#EDE9E0]'
            }`}
          >
            <SlidersHorizontal className="h-3.5 w-3.5" aria-hidden="true" />
            Customize
          </button>
          <button
            type="button"
            onClick={() => onNavigate('analytics')}
            className="text-[12px] font-medium text-[#141517] hover:underline px-2"
          >
            Show all…
          </button>
        </div>
      </div>

      {/* Inline Dashboard Customizer Panel (persisted to D1) */}
      {customizing && (
        <section className="rounded-[20px] border border-[#DDD7CB] bg-[#FAF8F3] p-4 sm:p-5 space-y-3">
          <div className="flex items-center justify-between">
            <h2 className="text-[14px] font-semibold text-[#141517]">
              Customize Your Dashboard (saved to your account)
            </h2>
            <span className="font-mono text-[11px] text-[#75777E]">
              Toggle visibility & reorder
            </span>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-2.5">
            {preferences.sectionOrder.map((secId, idx) => {
              const hidden = hiddenSet.has(secId);
              return (
                <div
                  key={secId}
                  className="flex items-center justify-between gap-2 rounded-[14px] bg-[#EDE9E0] px-3 py-2"
                >
                  <button
                    type="button"
                    onClick={() => toggleSectionVisibility(secId)}
                    className="flex items-center gap-2 text-[12px] font-medium text-[#141517] truncate"
                  >
                    {hidden ? (
                      <EyeOff className="h-3.5 w-3.5 text-[#75777E]" />
                    ) : (
                      <Eye className="h-3.5 w-3.5 text-[#141517]" />
                    )}
                    <span className={hidden ? 'line-through text-[#75777E]' : ''}>
                      {SECTION_LABELS[secId]}
                    </span>
                  </button>
                  <div className="flex items-center gap-1 shrink-0">
                    <button
                      type="button"
                      disabled={idx === 0}
                      onClick={() => moveSection(secId, -1)}
                      aria-label={`Move ${SECTION_LABELS[secId]} up`}
                      className="rounded p-1 text-[#4E5056] hover:bg-[#FAF8F3] disabled:opacity-30"
                    >
                      <ArrowUp className="h-3 w-3" />
                    </button>
                    <button
                      type="button"
                      disabled={idx === preferences.sectionOrder.length - 1}
                      onClick={() => moveSection(secId, 1)}
                      aria-label={`Move ${SECTION_LABELS[secId]} down`}
                      className="rounded p-1 text-[#4E5056] hover:bg-[#FAF8F3] disabled:opacity-30"
                    >
                      <ArrowDown className="h-3 w-3" />
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        </section>
      )}

      <div className="grid grid-cols-1 xl:grid-cols-12 gap-5 items-start">
        {/* Main Center Column (8 Cols) */}
        <div className={`${railSectionsOrder.length > 0 ? 'xl:col-span-8' : 'xl:col-span-12'} space-y-5`}>
          {profiles.length === 0 && (
            <section className="rounded-[20px] border border-[#DDD7CB] bg-[#FAF8F3] p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <div>
                <span className="inline-block rounded-full bg-[#F5BCE0] px-2.5 py-0.5 font-mono text-[11px] font-medium text-[#141517]">
                  0 Profiles Connected
                </span>
                <p className="mt-2 text-[13px] text-[#4E5056]">
                  BakaCodes never fabricates user statistics. Connect your first handle to
                  populate live solved counts, rating trends, and personalized queues.
                </p>
              </div>
              <button
                type="button"
                onClick={() => onNavigate('profiles')}
                className="inline-flex shrink-0 h-[38px] items-center gap-2 rounded-full bg-[#141517] px-5 text-[13px] font-medium text-[#FAF8F3] hover:bg-[#242629]"
              >
                <Plus className="h-4 w-4" aria-hidden="true" />
                Connect Profile
              </button>
            </section>
          )}

          {mainSectionsOrder.map((secId) =>
            secId === 'bento' ? (
              <section key="bento" className="grid grid-cols-1 md:grid-cols-12 gap-4">
          {/* Card 1: Butter Yellow — Solved & Activity (Circle full-height track bars) */}
          <div className="md:col-span-5 rounded-[20px] bg-[#F3D96B] p-5 flex flex-col justify-between min-h-[176px]">
            <div>
              <div className="flex items-center justify-between">
                <h2 className="text-[15px] font-semibold text-[#141517]">Solved & Activity</h2>
                <button
                  type="button"
                  onClick={() => onNavigate('analytics')}
                  aria-label="Open analytics"
                  className="flex h-7 w-7 items-center justify-center rounded-full bg-[#141517] text-[#FAF8F3] hover:scale-105 transition-transform"
                >
                  <ArrowUpRight className="h-3.5 w-3.5" />
                </button>
              </div>
              <div className="mt-2 grid grid-cols-3 gap-2">
                <div>
                  <p className="font-mono text-[18px] font-semibold tabular-nums text-[#141517]">
                    {analytics?.totalSolved ?? '—'}
                  </p>
                  <p className="text-[10px] font-medium uppercase text-[#141517]/70">TOTAL</p>
                </div>
                <div>
                  <p className="font-mono text-[18px] font-semibold tabular-nums text-[#141517]">
                    {weeklyAccepted}
                  </p>
                  <p className="text-[10px] font-medium uppercase text-[#141517]/70">7D AC</p>
                </div>
                <div>
                  <p className="font-mono text-[18px] font-semibold tabular-nums text-[#141517]">
                    {weeklyGoal}
                  </p>
                  <p className="text-[10px] font-medium uppercase text-[#141517]/70">GOAL</p>
                </div>
              </div>
            </div>

            {/* Thin Vertical Bars Inside Full-Height Rounded Tracks */}
            <div className="mt-4 flex items-end gap-2.5 h-[48px]">
              {activityBars.length > 0 ? (
                activityBars.map((b) => (
                  <div
                    key={b.date}
                    title={`${b.date}: ${b.submissions} submissions`}
                    className="flex-1 max-w-[26px] h-full rounded-full bg-[#141517]/12 flex items-end p-[2px]"
                  >
                    <div
                      className="w-full rounded-full bg-[#141517]"
                      style={{
                        height: `${Math.max(16, Math.round((b.submissions / maxBar) * 100))}%`,
                      }}
                    />
                  </div>
                ))
              ) : (
                <p className="text-[11px] text-[#141517]/70">
                  No recent submission bars yet
                </p>
              )}
            </div>
          </div>

          {/* Card 2: Blossom Pink — Rating Summary */}
          <div className="md:col-span-7 rounded-[20px] bg-[#F5BCE0] p-5 flex flex-col justify-between min-h-[176px]">
            <div>
              <div className="flex items-center justify-between">
                <h2 className="text-[15px] font-semibold text-[#141517]">Rating summary</h2>
                <button
                  type="button"
                  onClick={() => onNavigate('analytics')}
                  aria-label="Open rating analytics"
                  className="flex h-7 w-7 items-center justify-center rounded-full bg-[#141517] text-[#FAF8F3] hover:scale-105 transition-transform"
                >
                  <ArrowUpRight className="h-3.5 w-3.5" />
                </button>
              </div>
              <div className="mt-2 grid grid-cols-3 gap-2">
                <div>
                  <p className="font-mono text-[18px] font-semibold tabular-nums text-[#141517]">
                    {analytics?.highestRating?.rating ?? '—'}
                  </p>
                  <p className="text-[10px] font-medium uppercase text-[#141517]/70">PEAK</p>
                </div>
                <div>
                  <p className="font-mono text-[18px] font-semibold tabular-nums text-[#141517]">
                    {analytics?.highestRating?.platformId.toUpperCase() ?? '—'}
                  </p>
                  <p className="text-[10px] font-medium uppercase text-[#141517]/70">PLATFORM</p>
                </div>
                <div>
                  <p className="font-mono text-[18px] font-semibold tabular-nums text-[#141517]">
                    {ratingPts.length > 0 ? ratingPts.length : '—'}
                  </p>
                  <p className="text-[10px] font-medium uppercase text-[#141517]/70">CONTESTS</p>
                </div>
              </div>
            </div>

            {ratingPts.length > 1 ? (
              <svg viewBox="0 0 240 44" className="w-full h-[44px] mt-3 overflow-visible">
                <polyline
                  fill="none"
                  stroke="#141517"
                  strokeWidth="2"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  points={(() => {
                    const minR = Math.min(...ratingPts.map((p) => p.rating));
                    const maxR = Math.max(...ratingPts.map((p) => p.rating));
                    const span = Math.max(1, maxR - minR);
                    return ratingPts
                      .map((p, i) => {
                        const x = (i / (ratingPts.length - 1)) * 236 + 2;
                        const y = 38 - ((p.rating - minR) / span) * 32;
                        return `${x},${y}`;
                      })
                      .join(' ');
                  })()}
                />
              </svg>
            ) : (
              <p className="mt-3 text-[11px] text-[#141517]/70">
                Historical rating curve appears when a rated platform (e.g. Codeforces) is synced.
              </p>
            )}
          </div>

          {/* Card 3: Sage Olive — Weekly Goal Milestone Track (Be.run-inspired) */}
          <div className="md:col-span-6 rounded-[20px] bg-[#AFC072] p-5 flex flex-col justify-between gap-4">
            <div className="flex items-center justify-between">
              <div>
                <h2 className="text-[15px] font-semibold text-[#141517]">Weekly Practice Plan</h2>
                <p className="text-[11px] text-[#141517]/75">
                  {weeklyPct}% of {weeklyGoal}-problem target
                </p>
              </div>
              <button
                type="button"
                onClick={() => onNavigate('settings')}
                aria-label="Adjust weekly goal"
                className="flex h-7 w-7 items-center justify-center rounded-full bg-[#141517] text-[#FAF8F3] hover:scale-105 transition-transform"
              >
                <ArrowUpRight className="h-3.5 w-3.5" />
              </button>
            </div>

            <div className="space-y-1.5 pt-3">
              <div className="relative h-2.5 w-full rounded-full bg-[#FAF8F3]/60">
                <div
                  className="h-full rounded-full bg-[#141517] transition-all"
                  style={{ width: `${weeklyPct}%` }}
                />
                <span
                  className="absolute -top-6 -translate-x-1/2 rounded-full bg-[#141517] px-2 py-0.5 font-mono text-[10px] font-semibold text-[#FAF8F3] tabular-nums"
                  style={{ left: `${Math.min(92, Math.max(8, weeklyPct))}%` }}
                >
                  {weeklyAccepted} AC
                </span>
              </div>
              <div className="flex justify-between font-mono text-[10px] text-[#141517]/75">
                <span>0</span>
                <span>{weeklyGoal} goal</span>
              </div>
            </div>
          </div>

          {/* Card 4: Periwinkle Blue — Connected Platforms */}
          <div className="md:col-span-6 rounded-[20px] bg-[#B9CBEF] p-5 flex flex-col justify-between">
            <div className="flex items-center justify-between">
              <h2 className="text-[15px] font-semibold text-[#141517]">Platforms & Sync</h2>
              <button
                type="button"
                onClick={() => onNavigate('profiles')}
                aria-label="Manage platforms"
                className="flex h-7 w-7 items-center justify-center rounded-full bg-[#141517] text-[#FAF8F3] hover:scale-105 transition-transform"
              >
                <ArrowUpRight className="h-3.5 w-3.5" />
              </button>
            </div>
            <div className="mt-2 grid grid-cols-3 gap-2">
              <div>
                <p className="font-mono text-[18px] font-semibold tabular-nums text-[#141517]">
                  {profiles.length}
                </p>
                <p className="text-[10px] font-medium uppercase text-[#141517]/75">
                  CONNECTED
                </p>
              </div>
              <div>
                <p className="font-mono text-[18px] font-semibold tabular-nums text-[#141517]">
                  {profiles.filter((p) => p.connectionStatus === 'connected').length}
                </p>
                <p className="text-[10px] font-medium uppercase text-[#141517]/75">
                  HEALTHY
                </p>
              </div>
              <div>
                <p className="font-mono text-[18px] font-semibold tabular-nums text-[#141517]">
                  {analytics?.topicDistribution.length ?? 0}
                </p>
                <p className="text-[10px] font-medium uppercase text-[#141517]/75">
                  TOPICS
                </p>
              </div>
            </div>
          </div>
              </section>
            ) : (
              <section key="queue" className="space-y-3">
                <div className="flex items-center justify-between">
                  <h2 className="text-[16px] font-semibold text-[#141517]">
                    {recommendations.length > 0 ? 'Recommended queue' : 'Starter problem queue'}
                  </h2>
                  <button
                    type="button"
                    onClick={() => onNavigate('discover')}
                    className="rounded-full bg-[#141517] px-3 py-1 text-[11px] font-medium text-[#FAF8F3]"
                  >
                    Browse all
                  </button>
                </div>

                {activeItem ? (
                <div className="grid grid-cols-1 md:grid-cols-12 gap-0 rounded-[20px] overflow-hidden border border-[#E7E2D8] bg-[#FAF8F3]">
                  <div className="md:col-span-6 p-3 space-y-2">
                    {queueItems.map((item, idx) => {
                      const isSelected = idx === selectedQueueIdx;
                      return (
                        <button
                          key={item.problem.id}
                          type="button"
                          onClick={() => setSelectedQueueIdx(idx)}
                          className={`w-full flex items-center justify-between gap-2 rounded-full px-3.5 py-2.5 text-left transition-colors ${
                            isSelected
                              ? 'bg-[#F5BCE0] text-[#141517]'
                              : 'bg-[#EDE9E0] text-[#141517] hover:bg-[#E4DFD4]'
                          }`}
                        >
                          <div className="min-w-0">
                            <p className="truncate text-[13px] font-semibold">
                              {item.problem.title}
                            </p>
                            <p className="truncate text-[11px] text-[#4E5056]">
                              {item.subtitle}
                            </p>
                          </div>
                          <span className="shrink-0 rounded-full bg-[#FAF8F3] px-2.5 py-0.5 font-mono text-[10px] font-medium text-[#141517]">
                            {item.problem.externalProblemId}
                          </span>
                        </button>
                      );
                    })}
                  </div>

                  <div className="md:col-span-6 bg-[#F5BCE0] p-5 flex flex-col justify-between gap-4">
                    <div className="space-y-3">
                      <div className="flex items-start justify-between gap-2">
                        <div>
                          <h3 className="text-[16px] font-semibold text-[#141517]">
                            {activeItem.problem.title}
                          </h3>
                          <div className="mt-1 flex items-center gap-2">
                            <PlatformDotLabel platformId={activeItem.problem.platformId} />
                            <DifficultyBadge
                              difficulty={activeItem.problem.difficulty}
                              rating={activeItem.problem.platformRating}
                            />
                          </div>
                        </div>
                        <span className="shrink-0 whitespace-nowrap rounded-full bg-[#FAF8F3] px-2.5 py-0.5 font-mono text-[11px] font-medium text-[#141517]">
                          {activeItem.badge}
                        </span>
                      </div>

                      <div className="flex flex-wrap gap-1.5">
                        {activeItem.problem.topics.slice(0, 3).map((t) => (
                          <span
                            key={t}
                            className="rounded-full bg-[#141517]/10 px-2.5 py-0.5 text-[11px] font-medium text-[#141517]"
                          >
                            {t}
                          </span>
                        ))}
                      </div>

                      <p className="text-[12px] leading-[18px] text-[#141517]/85">
                        {activeItem.reasons.join(' ')}
                      </p>
                    </div>

                    <div className="flex items-center gap-2 pt-2">
                      <a
                        href={activeItem.problem.url}
                        target="_blank"
                        rel="noreferrer"
                        className="inline-flex h-[34px] items-center gap-1.5 rounded-full bg-[#141517] px-4 text-[12px] font-medium text-[#FAF8F3] hover:bg-[#242629]"
                      >
                        Open problem
                        <ExternalLink className="h-3 w-3" aria-hidden="true" />
                      </a>
                      <button
                        type="button"
                        onClick={() => onInspectSimilar(activeItem.problem.id)}
                        className="inline-flex h-[34px] items-center gap-1.5 rounded-full bg-[#FAF8F3] px-4 text-[12px] font-medium text-[#141517] hover:bg-[#EDE9E0]"
                      >
                        <GitCompareArrows className="h-3.5 w-3.5" aria-hidden="true" />
                        Similar
                      </button>
                    </div>
                  </div>
                </div>
                ) : (
                  <div className="rounded-[20px] border border-[#E7E2D8] bg-[#FAF8F3] p-5 text-[13px] text-[#5C5E63]">
                    No problems available for this platform filter yet.
                  </div>
                )}
              </section>
            )
          )}
        </div>

        {/* Right Rail (4 Cols): Ordered & Toggleable */}
        {railSectionsOrder.length > 0 && (
          <aside className="xl:col-span-4 space-y-4">
            {railSectionsOrder.map((secId) =>
              secId === 'calendar' ? (
                <div key="calendar" className="rounded-[20px] bg-[#141517] text-[#FAF8F3] p-5 space-y-4">
          <div className="flex items-center justify-between">
            <h3 className="text-[15px] font-semibold">Practice Days</h3>
            <div className="flex items-center gap-1">
              <button
                type="button"
                onClick={() => setCalendarOffset((o) => o - 1)}
                aria-label="Previous month"
                className="rounded-full p-1 text-[#8C8D92] hover:bg-[#242629] hover:text-[#FAF8F3]"
              >
                <ChevronLeft className="h-4 w-4" />
              </button>
              <span className="font-mono text-[11px] text-[#FAF8F3] px-1">
                {monthLabel}
              </span>
              <button
                type="button"
                onClick={() => setCalendarOffset((o) => o + 1)}
                aria-label="Next month"
                className="rounded-full p-1 text-[#8C8D92] hover:bg-[#242629] hover:text-[#FAF8F3]"
              >
                <ChevronRight className="h-4 w-4" />
              </button>
            </div>
          </div>

          <div className="grid grid-cols-7 gap-y-2 text-center">
            {['M', 'T', 'W', 'T', 'F', 'S', 'S'].map((d, i) => (
              <span key={`${d}-${i}`} className="font-mono text-[10px] text-[#8C8D92]">
                {d}
              </span>
            ))}
            {Array.from({ length: firstWeekday }).map((_, i) => (
              <span key={`empty-${i}`} />
            ))}
            {Array.from({ length: daysInMonth }).map((_, idx) => {
              const dayNum = idx + 1;
              const iso = `${year}-${String(month + 1).padStart(2, '0')}-${String(dayNum).padStart(2, '0')}`;
              const isToday = iso === todayIso;
              const hasActivity = activeDates.has(iso);
              return (
                <span
                  key={iso}
                  className={`mx-auto flex h-7 w-7 items-center justify-center rounded-full font-mono text-[11px] tabular-nums ${
                    hasActivity
                      ? 'bg-[#F3D96B] font-semibold text-[#141517]'
                      : isToday
                        ? 'border border-[#FAF8F3]/60 text-[#FAF8F3]'
                        : 'text-[#8C8D92]'
                  }`}
                >
                  {dayNum}
                </span>
              );
            })}
          </div>

          <div className="flex items-center gap-4 border-t border-[#242629] pt-3 text-[11px] text-[#8C8D92]">
            <span className="inline-flex items-center gap-1.5">
              <span className="h-2 w-2 rounded-full border border-[#FAF8F3]/70" />
              Today
            </span>
            <span className="inline-flex items-center gap-1.5">
              <span className="h-2 w-2 rounded-full bg-[#F3D96B]" />
              Active day
            </span>
          </div>
                </div>
              ) : (
                <div key="timeline" className="rounded-[20px] border border-[#E7E2D8] bg-[#FAF8F3] p-5 space-y-3">
                  <div className="flex items-center justify-between">
                    <h3 className="text-[14px] font-semibold text-[#141517]">Recent timeline</h3>
                    <span className="font-mono text-[11px] text-[#75777E]">
                      {recentTimeline.length} logs
                    </span>
                  </div>

                  {recentTimeline.length === 0 ? (
                    <p className="text-[12px] text-[#75777E]">
                      Recent submissions will appear here once a profile is connected.
                    </p>
                  ) : (
                    <div className="space-y-2">
                      {recentTimeline.map((item) => (
                        <div
                          key={item.id}
                          className="flex items-center justify-between gap-2 rounded-[14px] bg-[#F4F1EA] px-3 py-2.5"
                        >
                          <div className="min-w-0">
                            {item.problemUrl ? (
                              <a
                                href={item.problemUrl}
                                target="_blank"
                                rel="noreferrer"
                                className="block truncate text-[12px] font-semibold text-[#141517] hover:underline"
                              >
                                {item.problemTitle}
                              </a>
                            ) : (
                              <p className="truncate text-[12px] font-semibold text-[#141517]">
                                {item.problemTitle}
                              </p>
                            )}
                            <div className="mt-0.5 flex items-center gap-2">
                              <PlatformDotLabel platformId={item.platformId} compact />
                              <span className="font-mono text-[10px] text-[#75777E]">
                                {new Date(item.submittedAt).toLocaleDateString('en-US', {
                                  month: 'short',
                                  day: 'numeric',
                                })}
                              </span>
                            </div>
                          </div>
                          <span className="shrink-0 rounded-full bg-[#FAF8F3] px-2 py-0.5 font-mono text-[10px] font-medium text-[#141517] border border-[#DDD7CB]">
                            {item.verdict}
                          </span>
                        </div>
                      ))}
                    </div>
                  )}

                  <button
                    type="button"
                    onClick={() => onNavigate('discover')}
                    className="w-full h-[38px] inline-flex items-center justify-center gap-1.5 rounded-full bg-[#141517] text-[13px] font-medium text-[#FAF8F3] hover:bg-[#242629] transition-colors"
                  >
                    View all problems
                    <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
                  </button>
                </div>
              )
            )}
          </aside>
        )}
      </div>
    </div>
  );
}
