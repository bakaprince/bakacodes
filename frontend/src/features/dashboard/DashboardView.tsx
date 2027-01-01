import { useState } from 'react';
import {
  ArrowRight,
  ChevronLeft,
  ChevronRight,
  ExternalLink,
  GitCompareArrows,
  Plus,
} from 'lucide-react';
import {
  SEED_PROBLEMS,
  type AnalyticsOverview,
  type ConnectedProfile,
  type RecommendationItem,
} from '@bakacodes/shared';
import type { NavSection } from '../../components/layout/AppShell.js';
import { PlatformDotLabel } from '../../components/icons/platforms/PlatformIcon.js';
import { DifficultyBadge } from '../../components/shared/StatusBadge.js';

interface DashboardViewProps {
  profiles: ConnectedProfile[];
  analytics: AnalyticsOverview | null;
  recommendations: RecommendationItem[];
  weeklyGoal: number;
  isLoading: boolean;
  onNavigate: (section: NavSection) => void;
  onInspectSimilar: (problemId: string) => void;
}

export function DashboardView({
  profiles,
  analytics,
  recommendations,
  weeklyGoal,
  isLoading,
  onNavigate,
  onInspectSimilar,
}: DashboardViewProps) {
  const [selectedQueueIdx, setSelectedQueueIdx] = useState(0);
  const [calendarOffset, setCalendarOffset] = useState(0);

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

  // Queue items: real recommendations when profiles are connected, otherwise curated catalog starter
  const queueItems =
    recommendations.length > 0
      ? recommendations.slice(0, 4).map((r) => ({
          problem: r.problem,
          subtitle: r.headline,
          reasons: r.reasons,
          badge: r.problem.expectedTimeComplexity,
        }))
      : SEED_PROBLEMS.slice(0, 4).map((p) => ({
          problem: p,
          subtitle: p.algorithms[0] ?? 'Core DSA',
          reasons: [p.summary],
          badge: p.expectedTimeComplexity,
        }));

  const activeItem = queueItems[selectedQueueIdx] ?? queueItems[0]!;

  // Calendar month calculation
  const now = new Date();
  const displayDate = new Date(Date.UTC(now.getUTCFullYear(), now.getUTCMonth() + calendarOffset, 1));
  const monthLabel = displayDate.toLocaleDateString('en-US', {
    month: 'long',
    year: 'numeric',
    timeZone: 'UTC',
  });
  const year = displayDate.getUTCFullYear();
  const month = displayDate.getUTCMonth();
  const daysInMonth = new Date(Date.UTC(year, month + 1, 0)).getUTCDate();
  const firstWeekday = (displayDate.getUTCDay() + 6) % 7; // Monday = 0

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

  const activityBars = (analytics?.activityTimeline ?? []).slice(-8);
  const maxBar = Math.max(1, ...activityBars.map((b) => b.submissions));

  const ratingPts = analytics?.ratingSeries[0]?.points.slice(-10) ?? [];

  return (
    <div className="grid grid-cols-1 xl:grid-cols-12 gap-5 items-start">
      {/* Main Center Column (8 Cols) */}
      <div className="xl:col-span-8 space-y-5">
        {/* Greeting Header */}
        <div className="flex flex-wrap items-end justify-between gap-3">
          <div>
            <h1 className="text-[26px] sm:text-[30px] font-semibold tracking-[-0.02em] text-[#141517]">
              BakaCodes Command Centre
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
          <button
            type="button"
            onClick={() => onNavigate('analytics')}
            className="text-[12px] font-medium text-[#141517] hover:underline"
          >
            Show all analytics…
          </button>
        </div>

        {/* Empty-state prompt if 0 profiles */}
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

        {/* Intelly 2x2 Pastel Bento Grid */}
        <section className="grid grid-cols-1 md:grid-cols-12 gap-4">
          {/* Card 1: Butter Yellow — Solved & Activity */}
          <div className="md:col-span-5 rounded-[20px] bg-[#F3D96B] p-5 flex flex-col justify-between min-h-[168px]">
            <div>
              <h2 className="text-[15px] font-semibold text-[#141517]">Solved & Activity:</h2>
              <div className="mt-2 grid grid-cols-3 gap-2">
                <div>
                  <p className="font-mono text-[18px] font-semibold tabular-nums text-[#141517]">
                    {analytics?.totalSolved ?? '—'}
                  </p>
                  <p className="text-[10px] font-medium uppercase text-[#141517]/70">
                    TOTAL
                  </p>
                </div>
                <div>
                  <p className="font-mono text-[18px] font-semibold tabular-nums text-[#141517]">
                    {weeklyAccepted}
                  </p>
                  <p className="text-[10px] font-medium uppercase text-[#141517]/70">
                    7D AC
                  </p>
                </div>
                <div>
                  <p className="font-mono text-[18px] font-semibold tabular-nums text-[#141517]">
                    {weeklyGoal}
                  </p>
                  <p className="text-[10px] font-medium uppercase text-[#141517]/70">
                    GOAL
                  </p>
                </div>
              </div>
            </div>

            {/* Mini Bar Chart */}
            <div className="mt-4 flex items-end gap-2 h-[44px]">
              {activityBars.length > 0 ? (
                activityBars.map((b) => (
                  <div
                    key={b.date}
                    title={`${b.date}: ${b.submissions} submissions`}
                    className="flex-1 rounded-full bg-[#141517]"
                    style={{
                      height: `${Math.max(18, Math.round((b.submissions / maxBar) * 100))}%`,
                    }}
                  />
                ))
              ) : (
                <p className="text-[11px] text-[#141517]/70">
                  No recent submission bars yet
                </p>
              )}
            </div>
          </div>

          {/* Card 2: Blossom Pink — Rating Trajectory */}
          <div className="md:col-span-7 rounded-[20px] bg-[#F5BCE0] p-5 flex flex-col justify-between min-h-[168px]">
            <div>
              <h2 className="text-[15px] font-semibold text-[#141517]">Rating summary:</h2>
              <div className="mt-2 grid grid-cols-3 gap-2">
                <div>
                  <p className="font-mono text-[18px] font-semibold tabular-nums text-[#141517]">
                    {analytics?.highestRating?.rating ?? '—'}
                  </p>
                  <p className="text-[10px] font-medium uppercase text-[#141517]/70">
                    PEAK
                  </p>
                </div>
                <div>
                  <p className="font-mono text-[18px] font-semibold tabular-nums text-[#141517]">
                    {analytics?.highestRating?.platformId.toUpperCase() ?? '—'}
                  </p>
                  <p className="text-[10px] font-medium uppercase text-[#141517]/70">
                    PLATFORM
                  </p>
                </div>
                <div>
                  <p className="font-mono text-[18px] font-semibold tabular-nums text-[#141517]">
                    {ratingPts.length > 0 ? ratingPts.length : '—'}
                  </p>
                  <p className="text-[10px] font-medium uppercase text-[#141517]/70">
                    CONTESTS
                  </p>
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

          {/* Card 3: Sage Olive — Difficulty Split */}
          <div className="md:col-span-6 rounded-[20px] bg-[#AFC072] p-5 flex flex-col justify-between">
            <h2 className="text-[15px] font-semibold text-[#141517]">By difficulty:</h2>
            <div className="mt-2 grid grid-cols-3 gap-2">
              <div>
                <p className="font-mono text-[18px] font-semibold tabular-nums text-[#141517]">
                  {analytics?.difficultyBreakdown.hasData
                    ? analytics.difficultyBreakdown.easy
                    : '—'}
                </p>
                <p className="text-[10px] font-medium uppercase text-[#141517]/75">EASY</p>
              </div>
              <div>
                <p className="font-mono text-[18px] font-semibold tabular-nums text-[#141517]">
                  {analytics?.difficultyBreakdown.hasData
                    ? analytics.difficultyBreakdown.medium
                    : '—'}
                </p>
                <p className="text-[10px] font-medium uppercase text-[#141517]/75">MEDIUM</p>
              </div>
              <div>
                <p className="font-mono text-[18px] font-semibold tabular-nums text-[#141517]">
                  {analytics?.difficultyBreakdown.hasData
                    ? analytics.difficultyBreakdown.hard
                    : '—'}
                </p>
                <p className="text-[10px] font-medium uppercase text-[#141517]/75">HARD</p>
              </div>
            </div>
          </div>

          {/* Card 4: Periwinkle Blue — Connected Platforms */}
          <div className="md:col-span-6 rounded-[20px] bg-[#B9CBEF] p-5 flex flex-col justify-between">
            <h2 className="text-[15px] font-semibold text-[#141517]">Platforms & Sync:</h2>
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

        {/* Intelly Connected Master-Detail Split (Queue List <-> Pink Detail Panel) */}
        <section className="space-y-3">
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

          <div className="grid grid-cols-1 md:grid-cols-12 gap-0 rounded-[20px] overflow-hidden border border-[#E7E2D8] bg-[#FAF8F3]">
            {/* Left List */}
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

            {/* Right Connected Pink Detail Panel */}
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
                  <span className="rounded-full bg-[#FAF8F3] px-2.5 py-0.5 font-mono text-[11px] font-medium text-[#141517]">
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
        </section>
      </div>

      {/* Right Rail (4 Cols): Monthly Activity Calendar + Recent Timeline */}
      <aside className="xl:col-span-4 rounded-[20px] border border-[#E7E2D8] bg-[#FAF8F3] p-5 space-y-5">
        {/* Month Header */}
        <div className="flex items-center justify-between">
          <button
            type="button"
            onClick={() => setCalendarOffset((o) => o - 1)}
            aria-label="Previous month"
            className="rounded-full p-1 text-[#4E5056] hover:bg-[#EDE9E0]"
          >
            <ChevronLeft className="h-4 w-4" />
          </button>
          <span className="rounded-full bg-[#F5BCE0] px-3.5 py-1 text-[12px] font-semibold text-[#141517]">
            {monthLabel}
          </span>
          <button
            type="button"
            onClick={() => setCalendarOffset((o) => o + 1)}
            aria-label="Next month"
            className="rounded-full p-1 text-[#4E5056] hover:bg-[#EDE9E0]"
          >
            <ChevronRight className="h-4 w-4" />
          </button>
        </div>

        {/* Calendar Grid */}
        <div className="grid grid-cols-7 gap-y-2 text-center">
          {['MO', 'TU', 'WE', 'TH', 'FR', 'SA', 'SU'].map((d) => (
            <span key={d} className="font-mono text-[10px] font-medium text-[#75777E]">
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
                  isToday
                    ? 'bg-[#F5BCE0] font-semibold text-[#141517]'
                    : hasActivity
                      ? 'bg-[#AFC072]/60 font-medium text-[#141517]'
                      : 'text-[#4E5056]'
                }`}
              >
                {dayNum}
              </span>
            );
          })}
        </div>

        <button
          type="button"
          onClick={() => onNavigate('profiles')}
          className="w-full h-[38px] rounded-full bg-[#141517] text-[13px] font-medium text-[#FAF8F3] hover:bg-[#242629] transition-colors"
        >
          Manage & Sync Profiles
        </button>

        {/* Recent Activity Timeline */}
        <div className="border-t border-[#E7E2D8] pt-4 space-y-3">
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
      </aside>
    </div>
  );
}
