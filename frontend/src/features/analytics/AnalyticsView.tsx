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
import { PlatformTag } from '../../components/shared/PlatformTag.js';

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
      <div className="p-8 text-center text-xs text-[#929AA5]">Loading analytics...</div>
    );
  }

  if (!analytics || analytics.connectedCount === 0) {
    return (
      <section className="rounded-md border border-[#252B32] bg-[#13171C] p-6 sm:p-8 max-w-2xl">
        <h2 className="text-lg font-semibold text-[#F4F5F6]">No analytics data yet</h2>
        <p className="mt-2 text-xs leading-relaxed text-[#929AA5]">
          Analytics are computed exclusively from verified data fetched from your connected
          profiles. Connect a Codeforces, LeetCode, or AtCoder profile to view platform
          comparisons, rating history, and activity timelines.
        </p>
        <button
          type="button"
          onClick={() => onNavigate('profiles')}
          className="mt-4 inline-flex items-center gap-2 rounded-md bg-[#C4F36B] px-4 py-2 text-sm font-semibold text-[#0B0D10] hover:bg-[#b5e45c]"
        >
          <Plus className="h-4 w-4" aria-hidden="true" />
          Connect a Profile
        </button>
      </section>
    );
  }

  const primaryRatingSeries = analytics.ratingSeries[0];

  return (
    <div className="space-y-6">
      {/* Platform Comparison Table */}
      <section className="rounded-md border border-[#252B32] bg-[#13171C]">
        <div className="border-b border-[#252B32] px-4 py-3">
          <h2 className="text-sm font-semibold text-[#F4F5F6]">Platform Comparison</h2>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="border-b border-[#252B32] text-[#929AA5]">
              <tr>
                <th className="px-4 py-2.5 font-medium">Platform</th>
                <th className="px-4 py-2.5 font-medium">Username</th>
                <th className="px-4 py-2.5 font-medium">Solved</th>
                <th className="px-4 py-2.5 font-medium">Current Rating</th>
                <th className="px-4 py-2.5 font-medium">Max Rating</th>
                <th className="px-4 py-2.5 font-medium">Contests</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#252B32]">
              {analytics.platformComparison.map((row) => (
                <tr key={`${row.platformId}-${row.username}`}>
                  <td className="px-4 py-3">
                    <PlatformTag platformId={row.platformId} />
                  </td>
                  <td className="px-4 py-3 font-mono text-[#F4F5F6]">{row.username}</td>
                  <td className="px-4 py-3 font-mono tabular-nums text-[#F4F5F6]">
                    {row.solvedCount !== null ? row.solvedCount.toLocaleString('en-US') : 'N/A'}
                  </td>
                  <td className="px-4 py-3 font-mono tabular-nums text-[#F4F5F6]">
                    {row.rating ?? 'N/A'}
                  </td>
                  <td className="px-4 py-3 font-mono tabular-nums text-[#F4F5F6]">
                    {row.maxRating ?? 'N/A'}
                  </td>
                  <td className="px-4 py-3 font-mono tabular-nums text-[#F4F5F6]">
                    {row.contestCount ?? 'N/A'}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>

      {/* Rating Progression & Activity Timeline */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <section className="rounded-md border border-[#252B32] bg-[#13171C] p-4">
          <div className="flex items-center justify-between mb-4">
            <div>
              <h2 className="text-sm font-semibold text-[#F4F5F6]">Rating Progression</h2>
              <p className="text-xs text-[#929AA5]">
                {primaryRatingSeries
                  ? `${primaryRatingSeries.platformId} (${primaryRatingSeries.username})`
                  : 'Historical contest ratings'}
              </p>
            </div>
          </div>

          {primaryRatingSeries && primaryRatingSeries.points.length > 0 ? (
            <div className="h-64 w-full">
              <ResponsiveContainer width="100%" height="100%">
                <LineChart data={primaryRatingSeries.points}>
                  <CartesianGrid stroke="#252B32" strokeDasharray="3 3" />
                  <XAxis
                    dataKey="date"
                    stroke="#929AA5"
                    tick={{ fontSize: 11, fill: '#929AA5' }}
                  />
                  <YAxis
                    stroke="#929AA5"
                    tick={{ fontSize: 11, fill: '#929AA5' }}
                    domain={['auto', 'auto']}
                  />
                  <Tooltip
                    contentStyle={{
                      backgroundColor: '#1B2128',
                      borderColor: '#252B32',
                      fontSize: '12px',
                      color: '#F4F5F6',
                    }}
                  />
                  <Line
                    type="monotone"
                    dataKey="rating"
                    stroke="#C4F36B"
                    strokeWidth={2}
                    dot={{ r: 2.5, fill: '#C4F36B' }}
                  />
                </LineChart>
              </ResponsiveContainer>
            </div>
          ) : (
            <div className="h-64 flex items-center justify-center rounded border border-[#252B32] bg-[#0B0D10] p-4 text-center text-xs text-[#929AA5]">
              No historical contest rating series available from your connected profiles.
            </div>
          )}
        </section>

        <section className="rounded-md border border-[#252B32] bg-[#13171C] p-4">
          <div className="mb-4">
            <h2 className="text-sm font-semibold text-[#F4F5F6]">Recent Submission Timeline</h2>
            <p className="text-xs text-[#929AA5]">
              Grouped by date from fetched recent submissions
            </p>
          </div>

          {analytics.activityTimeline.length > 0 ? (
            <div className="h-64 w-full">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={analytics.activityTimeline}>
                  <CartesianGrid stroke="#252B32" strokeDasharray="3 3" />
                  <XAxis
                    dataKey="date"
                    stroke="#929AA5"
                    tick={{ fontSize: 11, fill: '#929AA5' }}
                  />
                  <YAxis stroke="#929AA5" tick={{ fontSize: 11, fill: '#929AA5' }} />
                  <Tooltip
                    contentStyle={{
                      backgroundColor: '#1B2128',
                      borderColor: '#252B32',
                      fontSize: '12px',
                      color: '#F4F5F6',
                    }}
                  />
                  <Bar dataKey="submissions" fill="#252B32" name="Total Submissions" />
                  <Bar dataKey="accepted" fill="#C4F36B" name="Accepted" />
                </BarChart>
              </ResponsiveContainer>
            </div>
          ) : (
            <div className="h-64 flex items-center justify-center rounded border border-[#252B32] bg-[#0B0D10] p-4 text-center text-xs text-[#929AA5]">
              No recent submission timestamps returned by connected platforms.
            </div>
          )}
        </section>
      </div>

      {/* Topic Distribution */}
      {analytics.topicDistribution.length > 0 && (
        <section className="rounded-md border border-[#252B32] bg-[#13171C] p-4">
          <h2 className="text-sm font-semibold text-[#F4F5F6]">
            Topic Coverage (from recent tagged submissions)
          </h2>
          <div className="mt-4 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
            {analytics.topicDistribution.map((item) => (
              <div
                key={item.topic}
                className="flex items-center justify-between rounded border border-[#252B32] bg-[#0B0D10] px-3 py-2 text-xs"
              >
                <span className="text-[#F4F5F6] truncate">{item.topic}</span>
                <span className="font-mono font-semibold tabular-nums text-[#C4F36B]">
                  {item.solvedCount}
                </span>
              </div>
            ))}
          </div>
        </section>
      )}

      {/* Honest Data Notes */}
      {analytics.notes.length > 0 && (
        <section className="rounded-md border border-[#252B32] bg-[#13171C] p-4 space-y-1.5">
          <div className="flex items-center gap-2 text-xs font-medium text-[#F4F5F6]">
            <Info className="h-3.5 w-3.5 text-[#C4F36B]" aria-hidden="true" />
            <span>Data Transparency Notes</span>
          </div>
          <ul className="space-y-1 text-xs text-[#929AA5]">
            {analytics.notes.map((note) => (
              <li key={note}>• {note}</li>
            ))}
          </ul>
        </section>
      )}
    </div>
  );
}
