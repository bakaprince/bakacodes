import { useEffect, useMemo, useState } from 'react';
import {
  ChevronLeft,
  ChevronRight,
  ExternalLink,
  GitCompareArrows,
  Search,
  X,
} from 'lucide-react';
import { PLATFORM_REGISTRY, type PlatformId, type ProblemRecord, type SimilarProblemMatch } from '@bakacodes/shared';
import { api, type ProblemCatalogResponse } from '../../services/api.js';
import { PlatformDotLabel } from '../../components/icons/platforms/PlatformIcon.js';
import { DifficultyBadge } from '../../components/shared/StatusBadge.js';
import { HonestyPill } from '../../components/shared/HonestyPill.js';
import { Skeleton } from '../../components/shared/Skeleton.js';
import type { TableDensity } from '../settings/SettingsView.js';

interface ProblemDiscoveryViewProps {
  initialTopic?: string;
  platformMode: string;
  connectedPlatformIds: PlatformId[];
  solvedProblemIds: string[];
  tableDensity: TableDensity;
  onInspectSimilar: (problemId: string) => void;
}

export function ProblemDiscoveryView({
  initialTopic = '',
  platformMode,
  connectedPlatformIds,
  solvedProblemIds,
  tableDensity,
  onInspectSimilar,
}: ProblemDiscoveryViewProps) {
  const [search, setSearch] = useState('');
  const [platform, setPlatform] = useState(platformMode === 'all' ? '' : platformMode);
  const [difficulty, setDifficulty] = useState('');
  const [topic, setTopic] = useState(initialTopic);
  const [sort, setSort] = useState('difficulty');
  const [page, setPage] = useState(1);

  useEffect(() => {
    setPlatform(platformMode === 'all' ? '' : platformMode);
    setPage(1);
  }, [platformMode]);

  const [data, setData] = useState<ProblemCatalogResponse | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const [selectedProblem, setSelectedProblem] = useState<ProblemRecord | null>(null);
  const [mobileInspectorOpen, setMobileInspectorOpen] = useState(false);
  const [previewSimilar, setPreviewSimilar] = useState<SimilarProblemMatch[]>([]);
  const [loadingSimilar, setLoadingSimilar] = useState(false);

  useEffect(() => {
    setTopic(initialTopic);
    setPage(1);
  }, [initialTopic]);

  const excludeIdsParam = useMemo(
    () => (solvedProblemIds.length > 0 ? solvedProblemIds.join(',') : undefined),
    [solvedProblemIds]
  );

  const allowedPlatformsParam = useMemo(
    () => (connectedPlatformIds.length > 0 ? connectedPlatformIds.join(',') : undefined),
    [connectedPlatformIds]
  );

  useEffect(() => {
    let cancelled = false;
    setIsLoading(true);
    setError(null);

    api
      .getProblems({
        search: search.trim() || undefined,
        platform: platform || undefined,
        platforms: allowedPlatformsParam,
        difficulty: difficulty || undefined,
        topic: topic || undefined,
        excludeIds: excludeIdsParam,
        sort: sort || undefined,
        page,
        limit: 12,
      })
      .then((res) => {
        if (!cancelled) {
          setData(res);
          if (res.problems.length > 0) {
            setSelectedProblem((prev) =>
              prev && res.problems.some((p) => p.id === prev.id)
                ? prev
                : res.problems[0]!
            );
          } else {
            setSelectedProblem(null);
          }
        }
      })
      .catch((err) => {
        if (!cancelled) {
          setError(err instanceof Error ? err.message : 'Failed to load catalog.');
        }
      })
      .finally(() => {
        if (!cancelled) setIsLoading(false);
      });

    return () => {
      cancelled = true;
    };
  }, [search, platform, allowedPlatformsParam, difficulty, topic, excludeIdsParam, sort, page]);

  useEffect(() => {
    if (!selectedProblem) {
      setPreviewSimilar([]);
      return;
    }
    let cancelled = false;
    setLoadingSimilar(true);
    api
      .getSimilarProblems(selectedProblem.id)
      .then((res) => {
        if (!cancelled) setPreviewSimilar(res.matches.slice(0, 3));
      })
      .catch(() => {
        if (!cancelled) setPreviewSimilar([]);
      })
      .finally(() => {
        if (!cancelled) setLoadingSimilar(false);
      });
    return () => {
      cancelled = true;
    };
  }, [selectedProblem]);

  const problems = useMemo(() => data?.problems ?? [], [data]);
  const pagination = data?.pagination;
  const topics = data?.facets.topics ?? [];

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      const target = e.target as HTMLElement | null;
      if (
        target?.tagName === 'INPUT' ||
        target?.tagName === 'SELECT' ||
        target?.tagName === 'TEXTAREA'
      ) {
        return;
      }
      if (problems.length === 0) return;

      const currentIdx = selectedProblem
        ? problems.findIndex((p) => p.id === selectedProblem.id)
        : 0;

      if (e.key === 'j') {
        e.preventDefault();
        const next = problems[Math.min(problems.length - 1, currentIdx + 1)];
        if (next) setSelectedProblem(next);
      } else if (e.key === 'k') {
        e.preventDefault();
        const prev = problems[Math.max(0, currentIdx - 1)];
        if (prev) setSelectedProblem(prev);
      } else if (e.key === 'f' && selectedProblem) {
        e.preventDefault();
        onInspectSimilar(selectedProblem.id);
      }
    };

    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [problems, selectedProblem, onInspectSimilar]);

  const resetFilters = () => {
    setSearch('');
    setPlatform('');
    setDifficulty('');
    setTopic('');
    setSort('difficulty');
    setPage(1);
  };

  const rowHeight = tableDensity === 'compact' ? 'h-[40px]' : 'h-[48px]';

  const inspectorContent = selectedProblem ? (
    <div className="space-y-4">
      <div className="flex items-center justify-between gap-2">
        <div className="flex items-center gap-2">
          <PlatformDotLabel platformId={selectedProblem.platformId} />
          <span className="font-mono text-[11px] text-[#5C5E63]">
            {selectedProblem.externalProblemId}
          </span>
        </div>
        <DifficultyBadge
          difficulty={selectedProblem.difficulty}
          rating={selectedProblem.platformRating}
        />
      </div>

      <div>
        <h3 className="text-[17px] font-semibold leading-[23px] text-[#141517]">
          {selectedProblem.title}
        </h3>
        <p className="mt-1.5 text-[13px] leading-[19px] text-[#4E5056]">
          {selectedProblem.summary}
        </p>
      </div>

      <a
        href={selectedProblem.url}
        target="_blank"
        rel="noreferrer"
        className="inline-flex w-full h-[38px] items-center justify-center gap-2 rounded-full bg-[#141517] px-4 text-[13px] font-medium text-[#FAF8F3] hover:bg-[#242629] transition-colors"
      >
        <span>Solve on {selectedProblem.platformId}</span>
        <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
      </a>

      <div className="grid grid-cols-2 gap-2 rounded-[12px] bg-[#FAF8F3] p-3 text-[12px]">
        <div>
          <span className="font-mono text-[10px] uppercase text-[#75777E]">Time Bound</span>
          <p className="font-mono font-medium text-[#141517]">
            {selectedProblem.expectedTimeComplexity}
          </p>
        </div>
        <div>
          <span className="font-mono text-[10px] uppercase text-[#75777E]">Space Bound</span>
          <p className="font-mono font-medium text-[#141517]">
            {selectedProblem.expectedSpaceComplexity}
          </p>
        </div>
        <div className="col-span-2 border-t border-[#E7E2D8] pt-2">
          <span className="font-mono text-[10px] uppercase text-[#75777E]">Constraints</span>
          <p className="font-mono text-[11px] text-[#4E5056]">
            {selectedProblem.constraintProfile}
          </p>
        </div>
      </div>

      <div className="space-y-1.5">
        <span className="font-mono text-[11px] uppercase tracking-[0.06em] text-[#4E5056]">
          Algorithms & Techniques
        </span>
        <div className="flex flex-wrap gap-1.5">
          {selectedProblem.algorithms.map((a) => (
            <span
              key={a}
              className="rounded-full bg-[#141517] px-2.5 py-0.5 font-mono text-[11px] text-[#FAF8F3]"
            >
              {a}
            </span>
          ))}
          {selectedProblem.techniques.map((t) => (
            <span
              key={t}
              className="rounded-full bg-[#FAF8F3] border border-[#DDD7CB] px-2.5 py-0.5 text-[11px] text-[#141517]"
            >
              {t}
            </span>
          ))}
        </div>
      </div>

      <div className="border-t border-[#141517]/10 pt-3 space-y-2.5">
        <div className="flex items-center justify-between">
          <span className="font-mono text-[11px] uppercase tracking-[0.06em] text-[#4E5056]">
            Conceptual Matches
          </span>
          <button
            type="button"
            onClick={() => onInspectSimilar(selectedProblem.id)}
            className="font-mono text-[11px] font-semibold text-[#141517] hover:underline"
          >
            Deep-dive →
          </button>
        </div>

        {loadingSimilar ? (
          <p className="text-[12px] text-[#5C5E63]">Scanning catalog…</p>
        ) : previewSimilar.length === 0 ? (
          <p className="text-[12px] text-[#5C5E63]">
            No strong conceptual matches in current catalog.
          </p>
        ) : (
          <div className="space-y-2">
            {previewSimilar.map((m) => (
              <button
                key={m.problem.id}
                type="button"
                onClick={() => onInspectSimilar(selectedProblem.id)}
                className="w-full text-left rounded-[12px] bg-[#FAF8F3] p-2.5 hover:bg-[#EDE9E0] transition-colors"
              >
                <div className="flex items-center justify-between gap-2">
                  <div className="flex items-center gap-1.5 min-w-0">
                    <PlatformDotLabel platformId={m.problem.platformId} compact />
                    <span className="truncate text-[12px] font-medium text-[#141517]">
                      {m.problem.title}
                    </span>
                  </div>
                  <span className="font-mono text-[11px] font-semibold tabular-nums text-[#141517] shrink-0">
                    {m.score}%
                  </span>
                </div>
                {m.reasons[0] && (
                  <p className="mt-1 truncate text-[11px] text-[#5C5E63]">
                    {m.reasons[0]}
                  </p>
                )}
              </button>
            ))}
          </div>
        )}
      </div>
    </div>
  ) : (
    <p className="text-[13px] text-[#5C5E63]">Select a problem to inspect details.</p>
  );

  return (
    <div className="space-y-4">
      <section className="rounded-[20px] border border-[#DDD7CB] bg-[#FAF8F3] p-4 space-y-3">
        <div className="flex flex-col md:flex-row gap-3">
          <div className="flex-1 relative">
            <label htmlFor="catalog-search" className="sr-only">
              Search problems
            </label>
            <Search
              className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-[#75777E]"
              aria-hidden="true"
            />
            <input
              id="catalog-search"
              type="search"
              value={search}
              onChange={(e) => {
                setSearch(e.target.value);
                setPage(1);
              }}
              placeholder="Search by title, ID, algorithm, or tag…"
              className="w-full h-[38px] rounded-full border border-[#DDD7CB] bg-[#F4F1EA] pl-10 pr-4 text-[13px] text-[#141517] placeholder:text-[#75777E]"
            />
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <div className="flex items-center gap-1 overflow-x-auto">
              {[
                { id: '', label: 'All' },
                ...connectedPlatformIds.map((pid) => ({
                  id: pid,
                  label: PLATFORM_REGISTRY[pid].shortName,
                })),
              ].map((pl) => (
                <button
                  key={pl.id || 'all'}
                  type="button"
                  onClick={() => {
                    setPlatform(pl.id);
                    setPage(1);
                  }}
                  className={`h-[34px] rounded-full px-3.5 font-mono text-[11px] transition-colors ${
                    platform === pl.id
                      ? 'bg-[#141517] text-[#FAF8F3] font-semibold'
                      : 'border border-[#DDD7CB] bg-[#F4F1EA] text-[#4E5056] hover:text-[#141517]'
                  }`}
                >
                  {pl.label}
                </button>
              ))}
            </div>

            <select
              aria-label="Filter by difficulty"
              value={difficulty}
              onChange={(e) => {
                setDifficulty(e.target.value);
                setPage(1);
              }}
              className="h-[34px] rounded-full border border-[#DDD7CB] bg-[#F4F1EA] px-3 text-[12px] text-[#141517]"
            >
              <option value="">All Diff</option>
              <option value="easy">Easy</option>
              <option value="medium">Medium</option>
              <option value="hard">Hard</option>
            </select>

            <select
              aria-label="Filter by topic"
              value={topic}
              onChange={(e) => {
                setTopic(e.target.value);
                setPage(1);
              }}
              className="h-[34px] rounded-full border border-[#DDD7CB] bg-[#F4F1EA] px-3 text-[12px] text-[#141517]"
            >
              <option value="">All Topics</option>
              {topics.map((t) => (
                <option key={t} value={t}>
                  {t}
                </option>
              ))}
            </select>

            <select
              aria-label="Sort problems"
              value={sort}
              onChange={(e) => setSort(e.target.value)}
              className="h-[34px] rounded-full border border-[#DDD7CB] bg-[#F4F1EA] px-3 text-[12px] text-[#141517]"
            >
              <option value="difficulty">Sort: Difficulty</option>
              <option value="title">Sort: Title</option>
              <option value="rating_asc">Sort: Rating ↑</option>
              <option value="rating_desc">Sort: Rating ↓</option>
            </select>
          </div>
        </div>

        <div className="flex items-center justify-between text-[11px] font-mono text-[#75777E]">
          <span>
            {pagination?.total ?? 0} unsolved problems · j / k navigate · f similar
          </span>
          {(search || platform || difficulty || topic) && (
            <button
              type="button"
              onClick={resetFilters}
              className="font-semibold text-[#141517] hover:underline"
            >
              Clear all filters
            </button>
          )}
        </div>
      </section>

      {error && (
        <div
          role="alert"
          className="rounded-[12px] border border-[#DC2626]/30 bg-[#FEE2E2] p-3 text-[12px] text-[#B91C1C]"
        >
          {error}
        </div>
      )}

      {/* Connected Master-Detail Split */}
      <div className="grid grid-cols-1 xl:grid-cols-12 gap-4 items-start">
        <section className="xl:col-span-7 rounded-[20px] border border-[#DDD7CB] bg-[#FAF8F3] overflow-hidden">
          {isLoading ? (
            <div className="p-2.5 space-y-1.5" aria-busy="true" aria-label="Loading problems">
              {[1, 2, 3, 4, 5, 6, 7, 8].map((i) => (
                <Skeleton key={i} className={`${rowHeight} rounded-[14px] bg-[#EDE9E0]`} />
              ))}
            </div>
          ) : problems.length === 0 ? (
            <div className="min-h-[240px] flex flex-col items-center justify-center p-6 text-center space-y-2">
              <p className="text-[13px] text-[#5C5E63]">
                No problems match your current filters.
              </p>
              <button
                type="button"
                onClick={resetFilters}
                className="font-mono text-[12px] font-semibold text-[#141517] hover:underline"
              >
                Reset filters
              </button>
            </div>
          ) : (
            <div className="p-2.5 space-y-1.5">
              {problems.map((p) => {
                const isSelected = selectedProblem?.id === p.id;
                return (
                  <div
                    key={p.id}
                    onClick={() => {
                      setSelectedProblem(p);
                      setMobileInspectorOpen(true);
                    }}
                    className={`flex items-center justify-between gap-3 rounded-full px-4 cursor-pointer transition-colors ${rowHeight} ${
                      isSelected
                        ? 'bg-[#F5BCE0] text-[#141517]'
                        : 'bg-[#EDE9E0]/60 hover:bg-[#EDE9E0]'
                    }`}
                  >
                    <div className="flex items-center gap-3 min-w-0">
                      <div className="w-[70px] shrink-0">
                        <PlatformDotLabel platformId={p.platformId} compact />
                      </div>
                      <span className="hidden sm:inline font-mono text-[11px] text-[#5C5E63] w-[62px] shrink-0 truncate">
                        {p.externalProblemId}
                      </span>
                      <span className="truncate text-[13px] font-medium text-[#141517]">
                        {p.title}
                      </span>
                    </div>

                    <div className="flex items-center gap-2 shrink-0">
                      <DifficultyBadge
                        difficulty={p.difficulty}
                        rating={p.platformRating}
                      />
                      <button
                        type="button"
                        onClick={(e) => {
                          e.stopPropagation();
                          onInspectSimilar(p.id);
                        }}
                        title="Find similar problems"
                        aria-label={`Find similar to ${p.title}`}
                        className="rounded-full p-1 text-[#4E5056] hover:bg-[#FAF8F3]"
                      >
                        <GitCompareArrows className="h-3.5 w-3.5" aria-hidden="true" />
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>
          )}

          {pagination && pagination.totalPages > 1 && (
            <div className="flex items-center justify-between border-t border-[#E7E2D8] px-4 py-2.5 font-mono text-[11px] text-[#5C5E63]">
              <span className="tabular-nums">
                Page {pagination.page} / {pagination.totalPages}
              </span>
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  disabled={pagination.page <= 1}
                  onClick={() => setPage((p) => Math.max(1, p - 1))}
                  className="inline-flex items-center gap-1 rounded-full border border-[#DDD7CB] bg-[#F4F1EA] px-3 py-1 text-[#141517] disabled:opacity-40"
                >
                  <ChevronLeft className="h-3 w-3" />
                  Prev
                </button>
                <button
                  type="button"
                  disabled={pagination.page >= pagination.totalPages}
                  onClick={() => setPage((p) => p + 1)}
                  className="inline-flex items-center gap-1 rounded-full border border-[#DDD7CB] bg-[#F4F1EA] px-3 py-1 text-[#141517] disabled:opacity-40"
                >
                  Next
                  <ChevronRight className="h-3 w-3" />
                </button>
              </div>
            </div>
          )}
        </section>

        {/* Sticky Pastel Pink Quick Inspector (>= 1280px) */}
        <aside className="hidden xl:block xl:col-span-5 sticky top-[76px] rounded-[20px] bg-[#F5BCE0] p-5 max-h-[calc(100vh-96px)] overflow-y-auto">
          <div className="flex items-center justify-between border-b border-[#141517]/10 pb-3 mb-4">
            <span className="font-mono text-[11px] font-semibold tracking-[0.08em] text-[#141517]">
              QUICK INSPECTOR
            </span>
            <HonestyPill status="live" label="Catalog" />
          </div>
          {inspectorContent}
        </aside>
      </div>

      {/* Tablet/Mobile Slide-Over / Bottom Sheet Inspector */}
      {mobileInspectorOpen && selectedProblem && (
        <div
          className="fixed inset-0 z-50 xl:hidden flex items-end md:items-stretch md:justify-end"
          role="dialog"
          aria-modal="true"
          aria-label="Problem Quick Inspector"
        >
          <div
            className="fixed inset-0 bg-[#141517]/45"
            onClick={() => setMobileInspectorOpen(false)}
            aria-hidden="true"
          />
          <div className="relative w-full md:w-[420px] max-h-[85vh] md:max-h-full overflow-y-auto rounded-t-[20px] md:rounded-none bg-[#F5BCE0] p-5">
            <div className="flex items-center justify-between border-b border-[#141517]/10 pb-3 mb-4">
              <span className="font-mono text-[11px] font-semibold tracking-[0.08em] text-[#141517]">
                QUICK INSPECTOR
              </span>
              <button
                type="button"
                onClick={() => setMobileInspectorOpen(false)}
                aria-label="Close inspector"
                className="rounded-full p-1 text-[#141517] hover:bg-[#FAF8F3]/60"
              >
                <X className="h-4 w-4" />
              </button>
            </div>
            {inspectorContent}
          </div>
        </div>
      )}
    </div>
  );
}
