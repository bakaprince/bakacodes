import {
  Bar,
  BarChart,
  CartesianGrid,
  Line,
  LineChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import { Info, Plus } from 'lucide-react';
import type { AnalyticsOverview } from '@bakacodes/shared';
import type { NavSection } from '../../components/layout/AppShell.js';
import { PlatformDotLabel } from '../../components/icons/platforms/PlatformIcon.js';
import { IndexedHeader } from '../../components/shared/IndexedHeader.js';
import { Skeleton } from '../../components/shared/Skeleton.js';
import { SegmentedProgressBar } from '../../components/shared/SegmentedProgressBar.js';
import { HonestyPill } from '../../components/shared/HonestyPill.js';

interface AnalyticsViewProps {
  analytics: AnalyticsOverview | null;
  isLoading: boolean;
  onNavigate: (section: NavSection) => void;
}

export function AnalyticsView({
  analytics,
  isLoading,
  onNavigate,
}: AnalyticsViewProps) {
  if (isLoading) {
    return (
      <div className="space-y-5" aria-busy="true" aria-label="Loading analytics">
        <Skeleton className="h-[104px] rounded-[20px] bg-[#EDE9E0]" />
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
          <Skeleton className="h-[320px] rounded-[20px] bg-[#EDE9E0]" />
          <Skeleton className="h-[320px] rounded-[20px] bg-[#EDE9E0]" />
        </div>
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
          <Skeleton className="lg:col-span-6 h-[240px] rounded-[20px] bg-[#EDE9E0]" />
          <Skeleton className="lg:col-span-6 h-[240px] rounded-[20px] bg-[#EDE9E0]" />
        </div>
      </div>
    );
  }

  if (!analytics || analytics.connectedCount === 0) {
    return (
      <div className="bg-dot-matrix rounded-[20px] border border-[#DDD7CB] p-6 sm:p-10 min-h-[360px] flex items-center justify-center">
        <div className="w-full max-w-[520px] rounded-[20px] border border-[#DDD7CB] bg-[#FAF8F3] p-6 space-y-4">
          <span className="inline-block rounded-full bg-[#B9CBEF] px-2.5 py-0.5 font-mono text-[11px] font-medium text-[#141517]">
            00 / No Telemetry
          </span>
          <h2 className="text-[18px] font-semibold text-[#141517]">
            Connect a coding profile to view analytics
          </h2>
          <p className="text-[13px] leading-[20px] text-[#4E5056]">
            BakaCodes computes analytics strictly from verified platform data and never
            fabricates historical trends from a single snapshot.
          </p>
          <button
            type="button"
            onClick={() => onNavigate('profiles')}
            className="inline-flex h-[38px] items-center gap-2 rounded-full bg-[#141517] px-5 text-[13px] font-medium text-[#FAF8F3] hover:bg-[#242629]"
          >
            <Plus className="h-4 w-4" aria-hidden="true" />
            Connect Profile
          </button>
        </div>
      </div>
    );
  }

  const primaryRatingSeries = analytics.ratingSeries[0];
  const maxTopicSolved = Math.max(
    10,
    analytics.topicDistribution[0]?.solvedCount ?? 10
  );
  const activeDaysCount = analytics.activityTimeline.length;
  const consistencyPct = Math.min(100, Math.round((activeDaysCount / 30) * 100));

  return (
    <div className="space-y-6">
      {/* Circle-inspired Consistency Gauge Banner */}
      <section className="rounded-[20px] border border-[#DDD7CB] bg-[#FAF8F3] p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="space-y-1">
          <div className="flex items-center gap-2">
            <h2 className="text-[16px] font-semibold text-[#141517]">
              30-Day Practice Consistency
            </h2>
            <span className="rounded-full bg-[#AFC072]/50 px-2.5 py-0.5 font-mono text-[11px] font-semibold text-[#141517]">
              {activeDaysCount} active days
            </span>
          </div>
          <p className="text-[13px] text-[#4E5056]">
            Derived strictly from fetched recent submission timestamps across your
            connected platforms.
          </p>
        </div>

        <div className="flex items-center gap-4 shrink-0">
          <div className="text-right">
            <span className="font-mono text-[28px] font-semibold tabular-nums text-[#141517]">
              {consistencyPct}%
            </span>
            <p className="font-mono text-[10px] uppercase text-[#75777E]">CONSISTENCY</p>
          </div>
          <svg viewBox="0 0 80 48" className="w-[80px] h-[48px]" aria-hidden="true">
            <path
              d="M 8 42 A 32 32 0 0 1 72 42"
              fill="none"
              stroke="#EDE9E0"
              strokeWidth="7"
              strokeLinecap="round"
            />
            <path
              d="M 8 42 A 32 32 0 0 1 72 42"
              fill="none"
              stroke="#141517"
              strokeWidth="7"
              strokeLinecap="round"
              strokeDasharray="100.5"
              strokeDashoffset={100.5 - (consistencyPct / 100) * 100.5}
            />
          </svg>
        </div>
      </section>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        <section className="rounded-[20px] bg-[#F5BCE0] p-5 space-y-4">
          <div className="flex items-start justify-between gap-2">
            <div>
              <h2 className="text-[16px] font-semibold text-[#141517]">
                How are my contest ratings trending?
              </h2>
              <p className="mt-0.5 text-[12px] text-[#141517]/75">
                {primaryRatingSeries
                  ? `${primaryRatingSeries.platformId} (@${primaryRatingSeries.username}) native rating scale`
                  : 'Historical contest rating trajectory'}
              </p>
            </div>
            {primaryRatingSeries ? (
              <span className="rounded-full bg-[#FAF8F3] px-2.5 py-0.5 font-mono text-[11px] font-semibold tabular-nums text-[#141517]">
                {primaryRatingSeries.points.length} contests
              </span>
            ) : (
              <HonestyPill status="unsupported" label="No history" />
            )}
          </div>

          {primaryRatingSeries && primaryRatingSeries.points.length > 0 ? (
            <div className="h-60 w-full rounded-[14px] bg-[#FAF8F3]/75 p-3">
              <ResponsiveContainer width="100%" height="100%">
                <LineChart data={primaryRatingSeries.points}>
                  <CartesianGrid
                    stroke="#DDD7CB"
                    strokeDasharray="3 3"
                    vertical={false}
                  />
                  <XAxis
                    dataKey="date"
                    stroke="#5C5E63"
                    tick={{ fontSize: 11, fill: '#5C5E63', fontFamily: 'JetBrains Mono' }}
                  />
                  <YAxis
                    stroke="#5C5E63"
                    tick={{ fontSize: 11, fill: '#5C5E63', fontFamily: 'JetBrains Mono' }}
                    domain={['auto', 'auto']}
                  />
                  <Tooltip
                    contentStyle={{
                      backgroundColor: '#141517',
                      borderColor: '#141517',
                      borderRadius: '10px',
                      fontSize: '12px',
                      fontFamily: 'JetBrains Mono',
                      color: '#FAF8F3',
                    }}
                  />
                  <Line
                    type="monotone"
                    dataKey="rating"
                    stroke="#141517"
                    strokeWidth={2}
                    dot={{ r: 2.5, fill: '#141517' }}
                  />
                </LineChart>
              </ResponsiveContainer>
            </div>
          ) : (
            <div className="relative h-60 overflow-hidden rounded-[14px] border border-[#DDD7CB] bg-[#FAF8F3]/80 flex items-center justify-center p-4">
              {/* Faint demo curve preview in background */}
              <svg
                viewBox="0 0 360 140"
                preserveAspectRatio="none"
                className="pointer-events-none absolute inset-0 h-full w-full opacity-20"
                aria-hidden="true"
              >
                <defs>
                  <linearGradient id="demoRatingFill" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0%" stopColor="#141517" stopOpacity="0.28" />
                    <stop offset="100%" stopColor="#141517" stopOpacity="0" />
                  </linearGradient>
                </defs>
                <path
                  d="M0 105 Q 45 90, 90 95 T 180 68 T 270 52 T 360 28 L 360 140 L 0 140 Z"
                  fill="url(#demoRatingFill)"
                />
                <path
                  d="M0 105 Q 45 90, 90 95 T 180 68 T 270 52 T 360 28"
                  fill="none"
                  stroke="#141517"
                  strokeWidth="2.5"
                  strokeDasharray="5 4"
                />
              </svg>

              <div className="relative z-10 rounded-[14px] border border-[#DDD7CB] bg-[#FAF8F3]/95 px-4 py-3 text-center shadow-sm">
                <p className="text-[13px] font-medium text-[#141517]">
                  No historical rating available
                </p>
                <p className="mt-0.5 text-[11px] text-[#5C5E63]">
                  Sync a rated platform (e.g. Codeforces) to replace this preview with live history.
                </p>
              </div>
            </div>
          )}
        </section>

        <section className="rounded-[20px] bg-[#F3D96B] p-5 space-y-4">
          <div className="flex items-start justify-between gap-2">
            <div>
              <h2 className="text-[16px] font-semibold text-[#141517]">
                How consistent is my recent cadence?
              </h2>
              <p className="mt-0.5 text-[12px] text-[#141517]/75">
                Submissions vs. accepted solves by date
              </p>
            </div>
            <span className="rounded-full bg-[#FAF8F3] px-2.5 py-0.5 font-mono text-[11px] font-semibold tabular-nums text-[#141517]">
              {analytics.activityTimeline.length} active days
            </span>
          </div>

          {analytics.activityTimeline.length > 0 ? (
            <div className="h-60 w-full rounded-[14px] bg-[#FAF8F3]/75 p-3">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={analytics.activityTimeline}>
                  <CartesianGrid
                    stroke="#DDD7CB"
                    strokeDasharray="3 3"
                    vertical={false}
                  />
                  <XAxis
                    dataKey="date"
                    stroke="#5C5E63"
                    tick={{ fontSize: 11, fill: '#5C5E63', fontFamily: 'JetBrains Mono' }}
                  />
                  <YAxis
                    stroke="#5C5E63"
                    tick={{ fontSize: 11, fill: '#5C5E63', fontFamily: 'JetBrains Mono' }}
                  />
                  <Tooltip
                    contentStyle={{
                      backgroundColor: '#141517',
                      borderColor: '#141517',
                      borderRadius: '10px',
                      fontSize: '12px',
                      fontFamily: 'JetBrains Mono',
                      color: '#FAF8F3',
                    }}
                  />
                  <Bar dataKey="submissions" fill="#C5BEB0" name="Total" radius={[4, 4, 0, 0]} />
                  <Bar dataKey="accepted" fill="#141517" name="Accepted" radius={[4, 4, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </div>
          ) : (
            <div className="h-60 bg-hatched-unsupported flex items-center justify-center rounded-[14px] border border-[#DDD7CB] p-4 text-center text-[12px] text-[#5C5E63]">
              No recent submission timestamps returned by connected platforms.
            </div>
          )}
        </section>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-4">
        <section className="lg:col-span-6 space-y-3">
          <IndexedHeader index="01" title="Topic Mastery Matrix" />
          <div className="rounded-[20px] border border-[#DDD7CB] bg-[#FAF8F3] overflow-hidden">
            {analytics.topicDistribution.length === 0 ? (
              <div className="p-6 text-[12px] text-[#5C5E63]">
                Topic breakdown is populated from platforms that expose problem tags in
                recent submissions (e.g. Codeforces).
              </div>
            ) : (
              <table className="w-full text-left text-[13px]">
                <thead className="border-b border-[#E7E2D8] font-mono text-[11px] uppercase tracking-[0.06em] text-[#75777E]">
                  <tr>
                    <th className="px-4 py-2.5 font-medium">Topic</th>
                    <th className="px-4 py-2.5 font-medium">Mastery</th>
                    <th className="px-4 py-2.5 font-medium text-right">Solved</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#E7E2D8]">
                  {analytics.topicDistribution.map((t) => (
                    <tr key={t.topic} className="hover:bg-[#EDE9E0]/60">
                      <td className="px-4 py-2.5 text-[#141517] font-medium">{t.topic}</td>
                      <td className="px-4 py-2.5">
                        <SegmentedProgressBar
                          value={t.solvedCount}
                          max={maxTopicSolved}
                          segments={10}
                        />
                      </td>
                      <td className="px-4 py-2.5 text-right font-mono text-[12px] tabular-nums text-[#141517]">
                        {t.solvedCount}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            )}
          </div>
        </section>

        <section className="lg:col-span-6 space-y-3">
          <IndexedHeader index="02" title="Platform Contribution Ledger" />
          <div className="rounded-[20px] border border-[#DDD7CB] bg-[#FAF8F3] overflow-x-auto">
            <table className="w-full text-left text-[13px]">
              <thead className="border-b border-[#E7E2D8] font-mono text-[11px] uppercase tracking-[0.06em] text-[#75777E]">
                <tr>
                  <th className="px-4 py-2.5 font-medium">Platform</th>
                  <th className="px-4 py-2.5 font-medium">Solved</th>
                  <th className="px-4 py-2.5 font-medium">Rating</th>
                  <th className="px-4 py-2.5 font-medium">Max</th>
                  <th className="px-4 py-2.5 font-medium">Contests</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#E7E2D8]">
                {[...analytics.platformComparison]
                  .sort((a, b) => {
                    const solvedDiff = (b.solvedCount ?? -1) - (a.solvedCount ?? -1);
                    if (solvedDiff !== 0) return solvedDiff;
                    const ratingDiff = (b.rating ?? -1) - (a.rating ?? -1);
                    if (ratingDiff !== 0) return ratingDiff;
                    const maxDiff = (b.maxRating ?? -1) - (a.maxRating ?? -1);
                    if (maxDiff !== 0) return maxDiff;
                    return (b.contestCount ?? -1) - (a.contestCount ?? -1);
                  })
                  .map((row) => (
                  <tr key={`${row.platformId}-${row.username}`} className="hover:bg-[#EDE9E0]/60">
                    <td className="px-4 py-2.5">
                      <PlatformDotLabel platformId={row.platformId} />
                    </td>
                    <td className="px-4 py-2.5 font-mono text-[12px] tabular-nums text-[#141517]">
                      {row.solvedCount !== null ? row.solvedCount.toLocaleString('en-US') : '—'}
                    </td>
                    <td className="px-4 py-2.5 font-mono text-[12px] tabular-nums text-[#141517]">
                      {row.rating ?? '—'}
                    </td>
                    <td className="px-4 py-2.5 font-mono text-[12px] tabular-nums text-[#4E5056]">
                      {row.maxRating ?? '—'}
                    </td>
                    <td className="px-4 py-2.5 font-mono text-[12px] tabular-nums text-[#4E5056]">
                      {row.contestCount ?? '—'}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>
      </div>

      {analytics.notes.length > 0 && (
        <section className="rounded-[16px] border border-[#DDD7CB] bg-[#FAF8F3] p-4 space-y-1.5">
          <div className="flex items-center gap-2 font-mono text-[11px] uppercase tracking-[0.06em] text-[#141517]">
            <Info className="h-3.5 w-3.5" aria-hidden="true" />
            <span>Data Integrity Notes</span>
          </div>
          <ul className="space-y-1 text-[12px] text-[#4E5056]">
            {analytics.notes.map((n) => (
              <li key={n}>• {n}</li>
            ))}
          </ul>
        </section>
      )}
    </div>
  );
}
