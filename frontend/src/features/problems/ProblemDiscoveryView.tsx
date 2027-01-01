import { useEffect, useState } from 'react';
import {
  ChevronLeft,
  ChevronRight,
  ExternalLink,
  GitCompareArrows,
  Search,
} from 'lucide-react';
import type { ProblemRecord } from '@bakacodes/shared';
import { api, type ProblemCatalogResponse } from '../../services/api.js';
import { DifficultyBadge } from '../../components/shared/StatusBadge.js';
import { PlatformTag } from '../../components/shared/PlatformTag.js';

interface ProblemDiscoveryViewProps {
  onInspectSimilar: (problemId: string) => void;
}

export function ProblemDiscoveryView({ onInspectSimilar }: ProblemDiscoveryViewProps) {
  const [search, setSearch] = useState('');
  const [platform, setPlatform] = useState('');
  const [difficulty, setDifficulty] = useState('');
  const [topic, setTopic] = useState('');
  const [sort, setSort] = useState('difficulty');
  const [page, setPage] = useState(1);

  const [data, setData] = useState<ProblemCatalogResponse | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let cancelled = false;
    setIsLoading(true);
    setError(null);

    api
      .getProblems({
        search: search.trim() || undefined,
        platform: platform || undefined,
        difficulty: difficulty || undefined,
        topic: topic || undefined,
        sort: sort || undefined,
        page,
        limit: 12,
      })
      .then((res) => {
        if (!cancelled) {
          setData(res);
        }
      })
      .catch((err) => {
        if (!cancelled) {
          setError(err instanceof Error ? err.message : 'Failed to load problems.');
        }
      })
      .finally(() => {
        if (!cancelled) {
          setIsLoading(false);
        }
      });

    return () => {
      cancelled = true;
    };
  }, [search, platform, difficulty, topic, sort, page]);

  const problems: ProblemRecord[] = data?.problems ?? [];
  const pagination = data?.pagination;
  const topics = data?.facets.topics ?? [];

  const resetFilters = () => {
    setSearch('');
    setPlatform('');
    setDifficulty('');
    setTopic('');
    setSort('difficulty');
    setPage(1);
  };

  return (
    <div className="space-y-5">
      {/* Filter Toolbar */}
      <section className="rounded-md border border-[#252B32] bg-[#13171C] p-4 space-y-3">
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-3">
          <div className="lg:col-span-2 relative">
            <label htmlFor="problem-search" className="sr-only">
              Search problems
            </label>
            <Search
              className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-[#929AA5]"
              aria-hidden="true"
            />
            <input
              id="problem-search"
              type="search"
              value={search}
              onChange={(e) => {
                setSearch(e.target.value);
                setPage(1);
              }}
              placeholder="Search title, ID, algorithm, or topic..."
              className="w-full rounded-md border border-[#252B32] bg-[#0B0D10] pl-9 pr-3 py-2 text-sm text-[#F4F5F6] placeholder:text-[#929AA5]/60"
            />
          </div>

          <div>
            <label htmlFor="filter-platform" className="sr-only">
              Filter by platform
            </label>
            <select
              id="filter-platform"
              value={platform}
              onChange={(e) => {
                setPlatform(e.target.value);
                setPage(1);
              }}
              className="w-full rounded-md border border-[#252B32] bg-[#0B0D10] px-3 py-2 text-sm text-[#F4F5F6]"
            >
              <option value="">All Platforms</option>
              <option value="leetcode">LeetCode</option>
              <option value="codeforces">Codeforces</option>
              <option value="atcoder">AtCoder</option>
            </select>
          </div>

          <div>
            <label htmlFor="filter-difficulty" className="sr-only">
              Filter by difficulty
            </label>
            <select
              id="filter-difficulty"
              value={difficulty}
              onChange={(e) => {
                setDifficulty(e.target.value);
                setPage(1);
              }}
              className="w-full rounded-md border border-[#252B32] bg-[#0B0D10] px-3 py-2 text-sm text-[#F4F5F6]"
            >
              <option value="">All Difficulties</option>
              <option value="easy">Easy</option>
              <option value="medium">Medium</option>
              <option value="hard">Hard</option>
            </select>
          </div>

          <div>
            <label htmlFor="filter-topic" className="sr-only">
              Filter by topic
            </label>
            <select
              id="filter-topic"
              value={topic}
              onChange={(e) => {
                setTopic(e.target.value);
                setPage(1);
              }}
              className="w-full rounded-md border border-[#252B32] bg-[#0B0D10] px-3 py-2 text-sm text-[#F4F5F6]"
            >
              <option value="">All Topics</option>
              {topics.map((t) => (
                <option key={t} value={t}>
                  {t}
                </option>
              ))}
            </select>
          </div>
        </div>

        <div className="flex flex-wrap items-center justify-between gap-3 pt-1 text-xs text-[#929AA5]">
          <div>
            Showing{' '}
            <span className="font-mono text-[#F4F5F6] tabular-nums">
              {pagination?.total ?? 0}
            </span>{' '}
            verified catalog problems
          </div>

          <div className="flex items-center gap-3">
            <label htmlFor="sort-select" className="text-[#929AA5]">
              Sort:
            </label>
            <select
              id="sort-select"
              value={sort}
              onChange={(e) => setSort(e.target.value)}
              className="rounded border border-[#252B32] bg-[#0B0D10] px-2 py-1 text-xs text-[#F4F5F6]"
            >
              <option value="difficulty">Difficulty</option>
              <option value="title">Title (A–Z)</option>
              <option value="rating_asc">Platform Rating (Low–High)</option>
              <option value="rating_desc">Platform Rating (High–Low)</option>
            </select>
            {(search || platform || difficulty || topic) && (
              <button
                type="button"
                onClick={resetFilters}
                className="text-[#C4F36B] hover:underline"
              >
                Reset
              </button>
            )}
          </div>
        </div>
      </section>

      {error && (
        <div
          role="alert"
          className="rounded border border-rose-500/30 bg-rose-500/10 p-4 text-xs text-rose-300"
        >
          {error}
        </div>
      )}

      {/* Problem Catalog */}
      <section className="rounded-md border border-[#252B32] bg-[#13171C]">
        {isLoading ? (
          <div className="p-8 text-center text-xs text-[#929AA5]">Loading catalog...</div>
        ) : problems.length === 0 ? (
          <div className="p-8 text-center space-y-2">
            <p className="text-sm text-[#F4F5F6]">No problems match your filters.</p>
            <button
              type="button"
              onClick={resetFilters}
              className="text-xs text-[#C4F36B] hover:underline"
            >
              Clear all filters
            </button>
          </div>
        ) : (
          <>
            {/* Desktop Table */}
            <div className="hidden md:block overflow-x-auto">
              <table className="w-full text-left text-sm">
                <thead className="border-b border-[#252B32] text-xs text-[#929AA5]">
                  <tr>
                    <th className="px-4 py-3 font-medium">Problem</th>
                    <th className="px-4 py-3 font-medium">Platform</th>
                    <th className="px-4 py-3 font-medium">Difficulty</th>
                    <th className="px-4 py-3 font-medium">Algorithms & Topics</th>
                    <th className="px-4 py-3 font-medium">Complexity</th>
                    <th className="px-4 py-3 font-medium text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#252B32]">
                  {problems.map((p) => (
                    <tr key={p.id} className="hover:bg-[#1B2128]/50">
                      <td className="px-4 py-3">
                        <a
                          href={p.url}
                          target="_blank"
                          rel="noreferrer"
                          className="inline-flex items-center gap-1.5 font-medium text-[#F4F5F6] hover:text-[#C4F36B]"
                        >
                          <span className="font-mono text-xs text-[#929AA5]">
                            {p.externalProblemId}
                          </span>
                          <span>{p.title}</span>
                          <ExternalLink className="h-3 w-3 text-[#929AA5]" aria-hidden="true" />
                        </a>
                      </td>
                      <td className="px-4 py-3">
                        <PlatformTag platformId={p.platformId} compact />
                      </td>
                      <td className="px-4 py-3">
                        <div className="flex items-center gap-2">
                          <DifficultyBadge difficulty={p.difficulty} />
                          {p.platformRating !== null && (
                            <span className="font-mono text-xs tabular-nums text-[#929AA5]">
                              {p.platformRating}
                            </span>
                          )}
                        </div>
                      </td>
                      <td className="px-4 py-3">
                        <div className="flex flex-wrap gap-1">
                          {p.topics.slice(0, 3).map((t) => (
                            <span
                              key={t}
                              className="rounded border border-[#252B32] bg-[#0B0D10] px-1.5 py-0.5 text-[11px] text-[#929AA5]"
                            >
                              {t}
                            </span>
                          ))}
                        </div>
                      </td>
                      <td className="px-4 py-3 font-mono text-xs text-[#929AA5]">
                        {p.expectedTimeComplexity}
                      </td>
                      <td className="px-4 py-3 text-right">
                        <button
                          type="button"
                          onClick={() => onInspectSimilar(p.id)}
                          className="inline-flex items-center gap-1.5 rounded border border-[#252B32] bg-[#1B2128] px-2.5 py-1 text-xs font-medium text-[#F4F5F6] hover:border-[#C4F36B]/50 hover:text-[#C4F36B]"
                        >
                          <GitCompareArrows className="h-3.5 w-3.5" aria-hidden="true" />
                          Similar
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            {/* Mobile List */}
            <ul className="divide-y divide-[#252B32] md:hidden">
              {problems.map((p) => (
                <li key={p.id} className="p-4 space-y-2.5">
                  <div className="flex items-start justify-between gap-2">
                    <a
                      href={p.url}
                      target="_blank"
                      rel="noreferrer"
                      className="font-medium text-sm text-[#F4F5F6] hover:text-[#C4F36B]"
                    >
                      {p.externalProblemId} · {p.title}
                    </a>
                    <PlatformTag platformId={p.platformId} compact />
                  </div>
                  <div className="flex items-center gap-2 flex-wrap">
                    <DifficultyBadge difficulty={p.difficulty} />
                    <span className="font-mono text-xs text-[#929AA5]">
                      {p.expectedTimeComplexity}
                    </span>
                  </div>
                  <div className="flex items-center justify-between pt-1">
                    <div className="flex flex-wrap gap-1">
                      {p.topics.slice(0, 2).map((t) => (
                        <span
                          key={t}
                          className="rounded border border-[#252B32] bg-[#0B0D10] px-1.5 py-0.5 text-[11px] text-[#929AA5]"
                        >
                          {t}
                        </span>
                      ))}
                    </div>
                    <button
                      type="button"
                      onClick={() => onInspectSimilar(p.id)}
                      className="inline-flex items-center gap-1 rounded border border-[#252B32] bg-[#1B2128] px-2.5 py-1 text-xs font-medium text-[#F4F5F6]"
                    >
                      <GitCompareArrows className="h-3.5 w-3.5 text-[#C4F36B]" aria-hidden="true" />
                      Similar
                    </button>
                  </div>
                </li>
              ))}
            </ul>
          </>
        )}

        {/* Pagination */}
        {pagination && pagination.totalPages > 1 && (
          <div className="flex items-center justify-between border-t border-[#252B32] px-4 py-3 text-xs text-[#929AA5]">
            <span className="font-mono tabular-nums">
              Page {pagination.page} of {pagination.totalPages}
            </span>
            <div className="flex items-center gap-2">
              <button
                type="button"
                disabled={pagination.page <= 1}
                onClick={() => setPage((p) => Math.max(1, p - 1))}
                className="inline-flex items-center gap-1 rounded border border-[#252B32] bg-[#0B0D10] px-2.5 py-1 text-[#F4F5F6] disabled:opacity-40"
              >
                <ChevronLeft className="h-3.5 w-3.5" aria-hidden="true" />
                Prev
              </button>
              <button
                type="button"
                disabled={pagination.page >= pagination.totalPages}
                onClick={() => setPage((p) => p + 1)}
                className="inline-flex items-center gap-1 rounded border border-[#252B32] bg-[#0B0D10] px-2.5 py-1 text-[#F4F5F6] disabled:opacity-40"
              >
                Next
                <ChevronRight className="h-3.5 w-3.5" aria-hidden="true" />
              </button>
            </div>
          </div>
        )}
      </section>
    </div>
  );
}
