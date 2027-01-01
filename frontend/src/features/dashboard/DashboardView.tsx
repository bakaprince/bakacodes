import {
  ArrowRight,
  ExternalLink,
  Plus,
  Sparkles,
  UserCheck,
} from 'lucide-react';
import type {
  AnalyticsOverview,
  ConnectedProfile,
  RecommendationItem,
} from '@bakacodes/shared';
import type { NavSection } from '../../components/layout/AppShell.js';
import { DifficultyBadge, FreshnessBadge } from '../../components/shared/StatusBadge.js';
import { PlatformTag } from '../../components/shared/PlatformTag.js';

interface DashboardViewProps {
  profiles: ConnectedProfile[];
  analytics: AnalyticsOverview | null;
  recommendations: RecommendationItem[];
  isLoading: boolean;
  onNavigate: (section: NavSection) => void;
  onInspectSimilar: (problemId: string) => void;
}

export function DashboardView({
  profiles,
  analytics,
  recommendations,
  isLoading,
  onNavigate,
  onInspectSimilar,
}: DashboardViewProps) {
  if (isLoading) {
    return (
      <div className="space-y-6">
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {[0, 1, 2, 3].map((i) => (
            <div
              key={i}
              className="h-24 rounded-md border border-[#252B32] bg-[#13171C] animate-pulse"
            />
          ))}
        </div>
        <div className="h-64 rounded-md border border-[#252B32] bg-[#13171C] animate-pulse" />
      </div>
    );
  }

  if (profiles.length === 0) {
    return (
      <div className="space-y-6">
        <section className="rounded-md border border-[#252B32] bg-[#13171C] p-6 sm:p-8">
          <div className="max-w-2xl">
            <span className="inline-flex items-center rounded border border-[#C4F36B]/30 bg-[#C4F36B]/10 px-2 py-0.5 font-mono text-[11px] font-medium text-[#C4F36B]">
              NO PROFILES CONNECTED
            </span>
            <h2 className="mt-3 text-xl font-semibold tracking-tight text-[#F4F5F6]">
              Connect your coding handles to activate your command centre
            </h2>
            <p className="mt-2 text-sm leading-relaxed text-[#929AA5]">
              BakaCodes never fabricates solved counts, ratings, or activity. Connect a public
              handle from Codeforces, LeetCode, or AtCoder to fetch verified statistics,
              surface weak topics, and generate explainable recommendations.
            </p>
            <div className="mt-5 flex flex-wrap gap-3">
              <button
                type="button"
                onClick={() => onNavigate('profiles')}
                className="inline-flex items-center gap-2 rounded-md bg-[#C4F36B] px-4 py-2 text-sm font-semibold text-[#0B0D10] hover:bg-[#b5e45c] transition-colors"
              >
                <Plus className="h-4 w-4" aria-hidden="true" />
                Connect a Profile
              </button>
              <button
                type="button"
                onClick={() => onNavigate('discover')}
                className="inline-flex items-center gap-2 rounded-md border border-[#252B32] bg-[#1B2128] px-4 py-2 text-sm font-medium text-[#F4F5F6] hover:border-[#929AA5]/40 transition-colors"
              >
                Browse Problem Catalog
                <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </button>
            </div>
          </div>
        </section>

        <section className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <div className="rounded-md border border-[#252B32] bg-[#13171C] p-5">
            <h3 className="text-sm font-semibold text-[#F4F5F6]">Live Platform Sync</h3>
            <p className="mt-1.5 text-xs leading-relaxed text-[#929AA5]">
              Validates usernames directly against official and public platform endpoints.
              No passwords required.
            </p>
          </div>
          <div className="rounded-md border border-[#252B32] bg-[#13171C] p-5">
            <h3 className="text-sm font-semibold text-[#F4F5F6]">Conceptual Similarity</h3>
            <p className="mt-1.5 text-xs leading-relaxed text-[#929AA5]">
              Matches problems across platforms by algorithm, technique, data structure, and
              complexity — not just titles.
            </p>
          </div>
          <div className="rounded-md border border-[#252B32] bg-[#13171C] p-5">
            <h3 className="text-sm font-semibold text-[#F4F5F6]">Explainable Next Steps</h3>
            <p className="mt-1.5 text-xs leading-relaxed text-[#929AA5]">
              Every recommendation states the exact gap, progression rule, or technique
              behind it.
            </p>
          </div>
        </section>
      </div>
    );
  }

  const recentActivity = profiles
    .flatMap((p) => p.recentActivity)
    .sort((a, b) => b.submittedAt.localeCompare(a.submittedAt))
    .slice(0, 8);

  return (
    <div className="space-y-6">
      {/* Compact KPI Strip */}
      <section aria-label="Key metrics" className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4">
        <div className="rounded-md border border-[#252B32] bg-[#13171C] p-4">
          <p className="text-xs text-[#929AA5]">Verified Solved</p>
          <p className="mt-1 font-mono text-2xl font-semibold tabular-nums text-[#F4F5F6]">
            {analytics?.totalSolved !== null && analytics?.totalSolved !== undefined
              ? analytics.totalSolved.toLocaleString('en-US')
              : '—'}
          </p>
          <p className="mt-1 text-[11px] text-[#929AA5]">
            Across {analytics?.platformsWithSolvedCount ?? 0} reporting platform(s)
          </p>
        </div>

        <div className="rounded-md border border-[#252B32] bg-[#13171C] p-4">
          <p className="text-xs text-[#929AA5]">Highest Rating</p>
          <p className="mt-1 font-mono text-2xl font-semibold tabular-nums text-[#C4F36B]">
            {analytics?.highestRating ? analytics.highestRating.rating : '—'}
          </p>
          <p className="mt-1 text-[11px] text-[#929AA5] truncate">
            {analytics?.highestRating
              ? `${analytics.highestRating.platformId} (${analytics.highestRating.rankLabel ?? 'rated'})`
              : 'No rated platform connected'}
          </p>
        </div>

        <div className="rounded-md border border-[#252B32] bg-[#13171C] p-4">
          <p className="text-xs text-[#929AA5]">Connected Profiles</p>
          <p className="mt-1 font-mono text-2xl font-semibold tabular-nums text-[#F4F5F6]">
            {profiles.length}
          </p>
          <p className="mt-1 text-[11px] text-[#929AA5]">
            {profiles.filter((p) => p.connectionStatus === 'connected').length} healthy
          </p>
        </div>

        <div className="rounded-md border border-[#252B32] bg-[#13171C] p-4">
          <p className="text-xs text-[#929AA5]">Recent Activity</p>
          <p className="mt-1 font-mono text-2xl font-semibold tabular-nums text-[#F4F5F6]">
            {recentActivity.length}
          </p>
          <p className="mt-1 text-[11px] text-[#929AA5]">Latest fetched submissions</p>
        </div>
      </section>

      {/* Connected Platforms Table */}
      <section className="rounded-md border border-[#252B32] bg-[#13171C]">
        <div className="flex items-center justify-between border-b border-[#252B32] px-4 py-3">
          <div className="flex items-center gap-2">
            <UserCheck className="h-4 w-4 text-[#C4F36B]" aria-hidden="true" />
            <h2 className="text-sm font-semibold text-[#F4F5F6]">Connected Platforms</h2>
          </div>
          <button
            type="button"
            onClick={() => onNavigate('profiles')}
            className="text-xs font-medium text-[#C4F36B] hover:underline"
          >
            Manage profiles
          </button>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead className="border-b border-[#252B32] text-xs text-[#929AA5]">
              <tr>
                <th className="px-4 py-2.5 font-medium">Platform</th>
                <th className="px-4 py-2.5 font-medium">Handle</th>
                <th className="px-4 py-2.5 font-medium">Solved</th>
                <th className="px-4 py-2.5 font-medium">Rating</th>
                <th className="px-4 py-2.5 font-medium">Freshness</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#252B32]">
              {profiles.map((profile) => (
                <tr key={profile.id} className="hover:bg-[#1B2128]/50">
                  <td className="px-4 py-3">
                    <PlatformTag platformId={profile.platformId} />
                  </td>
                  <td className="px-4 py-3 font-mono text-xs text-[#F4F5F6]">
                    <a
                      href={profile.profileUrl}
                      target="_blank"
                      rel="noreferrer"
                      className="inline-flex items-center gap-1 hover:text-[#C4F36B]"
                    >
                      {profile.username}
                      <ExternalLink className="h-3 w-3 text-[#929AA5]" aria-hidden="true" />
                    </a>
                  </td>
                  <td className="px-4 py-3 font-mono text-xs tabular-nums text-[#F4F5F6]">
                    {profile.statistics?.solvedCount !== null &&
                    profile.statistics?.solvedCount !== undefined
                      ? profile.statistics.solvedCount.toLocaleString('en-US')
                      : 'N/A'}
                  </td>
                  <td className="px-4 py-3 font-mono text-xs tabular-nums text-[#F4F5F6]">
                    {profile.statistics?.rating !== null &&
                    profile.statistics?.rating !== undefined
                      ? `${profile.statistics.rating}${
                          profile.statistics.rankLabel
                            ? ` (${profile.statistics.rankLabel})`
                            : ''
                        }`
                      : 'N/A'}
                  </td>
                  <td className="px-4 py-3">
                    <FreshnessBadge
                      freshness={profile.statistics?.freshness ?? 'unavailable'}
                    />
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>

      {/* Two-column lower section: Recent Activity & Top Recommendations */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <section className="rounded-md border border-[#252B32] bg-[#13171C]">
          <div className="flex items-center justify-between border-b border-[#252B32] px-4 py-3">
            <h2 className="text-sm font-semibold text-[#F4F5F6]">Recent Activity</h2>
            <button
              type="button"
              onClick={() => onNavigate('analytics')}
              className="text-xs font-medium text-[#929AA5] hover:text-[#F4F5F6]"
            >
              View analytics
            </button>
          </div>
          {recentActivity.length === 0 ? (
            <div className="p-6 text-xs text-[#929AA5]">
              No recent submission records returned by connected platforms.
            </div>
          ) : (
            <ul className="divide-y divide-[#252B32]">
              {recentActivity.map((item) => (
                <li
                  key={item.id}
                  className="flex items-center justify-between gap-3 px-4 py-3 text-xs"
                >
                  <div className="min-w-0">
                    <div className="flex items-center gap-2">
                      <PlatformTag platformId={item.platformId} compact />
                      {item.problemUrl ? (
                        <a
                          href={item.problemUrl}
                          target="_blank"
                          rel="noreferrer"
                          className="truncate font-medium text-[#F4F5F6] hover:text-[#C4F36B]"
                        >
                          {item.problemTitle}
                        </a>
                      ) : (
                        <span className="truncate font-medium text-[#F4F5F6]">
                          {item.problemTitle}
                        </span>
                      )}
                    </div>
                    <p className="mt-1 font-mono text-[11px] text-[#929AA5]">
                      {new Date(item.submittedAt).toLocaleDateString('en-US', {
                        month: 'short',
                        day: 'numeric',
                      })}
                      {item.language ? ` · ${item.language}` : ''}
                    </p>
                  </div>
                  <span
                    className={`shrink-0 rounded border px-1.5 py-0.5 font-mono text-[10px] ${
                      item.verdict === 'OK' || item.verdict === 'AC'
                        ? 'border-emerald-500/30 bg-emerald-500/10 text-emerald-300'
                        : 'border-[#252B32] bg-[#1B2128] text-[#929AA5]'
                    }`}
                  >
                    {item.verdict}
                  </span>
                </li>
              ))}
            </ul>
          )}
        </section>

        <section className="rounded-md border border-[#252B32] bg-[#13171C]">
          <div className="flex items-center justify-between border-b border-[#252B32] px-4 py-3">
            <div className="flex items-center gap-2">
              <Sparkles className="h-4 w-4 text-[#C4F36B]" aria-hidden="true" />
              <h2 className="text-sm font-semibold text-[#F4F5F6]">
                Recommended Next Problems
              </h2>
            </div>
            <button
              type="button"
              onClick={() => onNavigate('recommendations')}
              className="text-xs font-medium text-[#C4F36B] hover:underline"
            >
              See all
            </button>
          </div>
          {recommendations.length === 0 ? (
            <div className="p-6 text-xs text-[#929AA5]">
              Recommendations will appear once profile activity is analyzed.
            </div>
          ) : (
            <ul className="divide-y divide-[#252B32]">
              {recommendations.slice(0, 4).map((rec) => (
                <li key={rec.problem.id} className="p-4 space-y-2">
                  <div className="flex items-start justify-between gap-3">
                    <div className="min-w-0">
                      <div className="flex items-center gap-2 flex-wrap">
                        <PlatformTag platformId={rec.problem.platformId} compact />
                        <DifficultyBadge difficulty={rec.problem.difficulty} />
                        <a
                          href={rec.problem.url}
                          target="_blank"
                          rel="noreferrer"
                          className="text-sm font-medium text-[#F4F5F6] hover:text-[#C4F36B] truncate"
                        >
                          {rec.problem.title}
                        </a>
                      </div>
                      <p className="mt-1 text-xs text-[#929AA5]">{rec.headline}</p>
                    </div>
                    <button
                      type="button"
                      onClick={() => onInspectSimilar(rec.problem.id)}
                      className="shrink-0 rounded border border-[#252B32] bg-[#1B2128] px-2 py-1 text-[11px] font-medium text-[#F4F5F6] hover:border-[#C4F36B]/50"
                    >
                      Similar
                    </button>
                  </div>
                </li>
              ))}
            </ul>
          )}
        </section>
      </div>
    </div>
  );
}
