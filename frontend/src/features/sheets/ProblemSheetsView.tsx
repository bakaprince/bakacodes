import { useEffect, useMemo, useState } from 'react';
import {
  Check,
  ChevronDown,
  ChevronRight,
  ExternalLink,
  Play,
  Search,
} from 'lucide-react';
import type {
  PracticeSheetWithProgress,
  SheetId,
  SheetProblemWithStatus,
} from '@bakacodes/shared';
import { api } from '../../services/api.js';
import { PlatformDotLabel } from '../../components/icons/platforms/PlatformIcon.js';
import { DifficultyBadge } from '../../components/shared/StatusBadge.js';
import { IndexedHeader } from '../../components/shared/IndexedHeader.js';
import { Skeleton } from '../../components/shared/Skeleton.js';
import type { TableDensity } from '../settings/SettingsView.js';

interface ProblemSheetsViewProps {
  tableDensity: TableDensity;
}

export function ProblemSheetsView({ tableDensity }: ProblemSheetsViewProps) {
  const [sheets, setSheets] = useState<PracticeSheetWithProgress[]>([]);
  const [selectedSheetId, setSelectedSheetId] = useState<SheetId>('blind-75');
  const [search, setSearch] = useState('');
  const [collapsedTopics, setCollapsedTopics] = useState<Record<string, boolean>>({});
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [togglingKey, setTogglingKey] = useState<string | null>(null);
  const [recentlySavedKey, setRecentlySavedKey] = useState<string | null>(null);

  useEffect(() => {
    let cancelled = false;
    setIsLoading(true);
    setError(null);

    api
      .getSheets()
      .then((res) => {
        if (!cancelled) {
          setSheets(res.sheets);
          if (res.sheets.length > 0 && !res.sheets.some((s) => s.id === selectedSheetId)) {
            setSelectedSheetId(res.sheets[0]!.id);
          }
        }
      })
      .catch((err) => {
        if (!cancelled) {
          setError(err instanceof Error ? err.message : 'Unable to load problem sheets.');
        }
      })
      .finally(() => {
        if (!cancelled) setIsLoading(false);
      });

    return () => {
      cancelled = true;
    };
  }, []);

  const activeSheet = useMemo(
    () => sheets.find((s) => s.id === selectedSheetId) ?? sheets[0] ?? null,
    [sheets, selectedSheetId]
  );

  const handleToggleProblem = async (
    sheetId: SheetId,
    problem: SheetProblemWithStatus
  ) => {
    if (problem.completionSource === 'auto') return;

    const nextCompleted = !problem.completed;
    setTogglingKey(`${sheetId}:${problem.key}`);

    // Optimistic update
    setSheets((prev) =>
      prev.map((sheet) => {
        if (sheet.id !== sheetId) return sheet;
        let completedCount = 0;
        let manualCompletedCount = 0;
        let nextProblem: SheetProblemWithStatus | null = null;

        const topics = sheet.topics.map((topic) => {
          let topicCompleted = 0;
          const problems = topic.problems.map((p) => {
            const updated: SheetProblemWithStatus =
              p.key === problem.key
                ? {
                    ...p,
                    completed: nextCompleted,
                    completionSource: nextCompleted ? 'manual' : null,
                  }
                : p;

            if (updated.completed) {
              completedCount += 1;
              topicCompleted += 1;
              if (updated.completionSource === 'manual') manualCompletedCount += 1;
            } else if (!nextProblem) {
              nextProblem = updated;
            }
            return updated;
          });
          return { ...topic, completedCount: topicCompleted, problems };
        });

        return {
          ...sheet,
          completedCount,
          manualCompletedCount,
          nextProblem,
          topics,
        };
      })
    );

    try {
      await api.toggleSheetProgress(sheetId, problem.key, nextCompleted);
      const savedId = `${sheetId}:${problem.key}`;
      setRecentlySavedKey(savedId);
      window.setTimeout(() => {
        setRecentlySavedKey((curr) => (curr === savedId ? null : curr));
      }, 750);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to save progress.');
      // Re-fetch to reconcile
      const refreshed = await api.getSheets();
      setSheets(refreshed.sheets);
    } finally {
      setTogglingKey(null);
    }
  };

  const toggleTopic = (topicId: string) => {
    setCollapsedTopics((prev) => ({ ...prev, [topicId]: !prev[topicId] }));
  };

  if (isLoading) {
    return (
      <div className="space-y-5" aria-busy="true" aria-label="Loading problem sheets">
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
          {[1, 2, 3, 4, 5, 6].map((i) => (
            <Skeleton key={i} className="h-[116px] rounded-[18px] bg-[#EDE9E0]" />
          ))}
        </div>
        <Skeleton className="h-[110px] rounded-[20px] bg-[#EDE9E0]" />
        <Skeleton className="h-[320px] rounded-[20px] bg-[#EDE9E0]" />
      </div>
    );
  }

  if (error) {
    return (
      <div
        role="alert"
        className="rounded-[14px] border border-[#DC2626]/30 bg-[#FEE2E2] p-4 text-[13px] text-[#B91C1C]"
      >
        {error}
      </div>
    );
  }

  if (!activeSheet) {
    return null;
  }

  const pct =
    activeSheet.totalCount > 0
      ? Math.round((activeSheet.completedCount / activeSheet.totalCount) * 100)
      : 0;

  const query = search.trim().toLowerCase();
  const filteredTopics = activeSheet.topics
    .map((topic) => ({
      ...topic,
      problems: query
        ? topic.problems.filter(
            (p) =>
              p.title.toLowerCase().includes(query) ||
              p.externalId.toLowerCase().includes(query) ||
              topic.title.toLowerCase().includes(query)
          )
        : topic.problems,
    }))
    .filter((t) => t.problems.length > 0);

  const rowPadding = tableDensity === 'compact' ? 'py-2' : 'py-2.5';

  return (
    <div className="space-y-5">
      {/* Sheet Selector Cards */}
      <section className="space-y-3">
        <IndexedHeader
          index="01"
          title="Problem Sheets"
          rightMeta={
            <span className="font-mono text-[11px] text-[#5C5E63]">
              {sheets.length} curated sheets
            </span>
          }
        />

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
          {sheets.map((sheet) => {
            const selected = sheet.id === activeSheet.id;
            const sheetPct =
              sheet.totalCount > 0
                ? Math.round((sheet.completedCount / sheet.totalCount) * 100)
                : 0;

            return (
              <button
                key={sheet.id}
                type="button"
                onClick={() => {
                  setSelectedSheetId(sheet.id);
                  setSearch('');
                }}
                className={`rounded-[18px] border p-4 text-left transition-colors cursor-pointer space-y-3 ${
                  selected
                    ? 'border-[#141517] bg-[#F3D96B]/65'
                    : 'border-[#DDD7CB] bg-[#FAF8F3] hover:bg-[#EDE9E0]/60'
                }`}
              >
                <div className="flex items-start justify-between gap-2">
                  <div className="min-w-0">
                    <p className="text-[15px] font-semibold text-[#141517] truncate">
                      {sheet.name}
                    </p>
                    <p className="text-[11px] text-[#5C5E63] truncate">
                      {sheet.author}
                    </p>
                  </div>
                  <span className="shrink-0 rounded-full bg-[#141517] px-2.5 py-0.5 font-mono text-[11px] font-semibold tabular-nums text-[#FAF8F3]">
                    {sheetPct}%
                  </span>
                </div>

                <div className="space-y-1.5">
                  <div className="h-2 w-full rounded-full bg-[#141517]/12 overflow-hidden">
                    <div
                      className="h-full rounded-full bg-[#141517] transition-all"
                      style={{ width: `${sheetPct}%` }}
                    />
                  </div>
                  <div className="flex items-center justify-between font-mono text-[11px] text-[#4E5056]">
                    <span>
                      {sheet.completedCount}/{sheet.totalCount} solved
                    </span>
                    <span>{sheet.topics.length} topics</span>
                  </div>
                </div>
              </button>
            );
          })}
        </div>
      </section>

      {/* Active Sheet Insights & Continue Banner */}
      <section className="rounded-[20px] border border-[#DDD7CB] bg-[#FAF8F3] p-5 space-y-4">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
          <div className="space-y-1">
            <div className="flex flex-wrap items-center gap-2">
              <h2 className="text-[20px] font-semibold tracking-[-0.02em] text-[#141517]">
                {activeSheet.name}
              </h2>
              <span className="rounded-full bg-[#EDE9E0] px-2.5 py-0.5 font-mono text-[11px] text-[#4E5056]">
                {activeSheet.completedCount} / {activeSheet.totalCount} ({pct}%)
              </span>
              {activeSheet.autoCompletedCount > 0 && (
                <span className="rounded-full bg-[#AFC072]/45 px-2.5 py-0.5 font-mono text-[11px] text-[#141517]">
                  {activeSheet.autoCompletedCount} auto-synced
                </span>
              )}
            </div>
            <p className="text-[13px] text-[#5C5E63]">{activeSheet.description}</p>
          </div>

          {activeSheet.nextProblem ? (
            <div className="flex flex-wrap items-center gap-2.5 rounded-[16px] bg-[#141517] px-4 py-3 text-[#FAF8F3] shrink-0">
              <div className="min-w-0 max-w-[260px]">
                <p className="font-mono text-[10px] uppercase text-[#F5BCE0]">
                  Continue Next · {activeSheet.nextProblem.topicTitle}
                </p>
                <p className="truncate text-[13px] font-medium">
                  {activeSheet.nextProblem.title}
                </p>
              </div>
              <a
                href={activeSheet.nextProblem.url}
                target="_blank"
                rel="noreferrer"
                className="inline-flex h-[32px] items-center gap-1.5 rounded-full bg-[#F3D96B] px-3.5 text-[12px] font-semibold text-[#141517] hover:opacity-90"
              >
                <Play className="h-3 w-3 fill-current" />
                <span>Solve</span>
                <ExternalLink className="h-3 w-3" />
              </a>
            </div>
          ) : (
            <span className="inline-flex items-center gap-1.5 rounded-full bg-[#AFC072] px-4 py-2 text-[12px] font-semibold text-[#141517]">
              <Check className="h-4 w-4" />
              Sheet Completed!
            </span>
          )}
        </div>

        {/* Search inside sheet */}
        <div className="relative">
          <Search
            className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-[#75777E]"
            aria-hidden="true"
          />
          <input
            type="search"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder={`Search problems or topics inside ${activeSheet.name}…`}
            className="w-full h-[38px] rounded-full border border-[#DDD7CB] bg-[#F4F1EA] pl-10 pr-4 text-[13px] text-[#141517] placeholder:text-[#75777E]"
          />
        </div>
      </section>

      {/* Topic-wise Problem Sections */}
      <section className="space-y-3">
        {filteredTopics.length === 0 ? (
          <div className="rounded-[20px] border border-[#DDD7CB] bg-[#FAF8F3] p-6 text-center text-[13px] text-[#5C5E63]">
            No problems match "{search}" in {activeSheet.name}.
          </div>
        ) : (
          filteredTopics.map((topic) => {
            const isCollapsed = Boolean(collapsedTopics[topic.id]) && !query;
            const topicPct =
              topic.totalCount > 0
                ? Math.round((topic.completedCount / topic.totalCount) * 100)
                : 0;

            return (
              <div
                key={topic.id}
                className="rounded-[20px] border border-[#DDD7CB] bg-[#FAF8F3] overflow-hidden"
              >
                <button
                  type="button"
                  onClick={() => toggleTopic(topic.id)}
                  className="w-full flex items-center justify-between gap-3 px-5 py-3.5 text-left hover:bg-[#EDE9E0]/50 transition-colors cursor-pointer"
                >
                  <div className="flex items-center gap-2.5 min-w-0">
                    {isCollapsed ? (
                      <ChevronRight key="closed" className="animate-icon-blur h-4 w-4 text-[#5C5E63] shrink-0" />
                    ) : (
                      <ChevronDown key="open" className="animate-icon-blur h-4 w-4 text-[#5C5E63] shrink-0" />
                    )}
                    <span className="text-[14px] font-semibold text-[#141517] truncate">
                      {topic.title}
                    </span>
                  </div>

                  <div className="flex items-center gap-3 shrink-0">
                    <div className="hidden sm:block w-24 h-1.5 rounded-full bg-[#E5E0D5] overflow-hidden">
                      <div
                        className="h-full rounded-full bg-[#141517]"
                        style={{ width: `${topicPct}%` }}
                      />
                    </div>
                    <span className="font-mono text-[11px] font-medium tabular-nums text-[#5C5E63]">
                      {topic.completedCount}/{topic.totalCount}
                    </span>
                  </div>
                </button>

                {!isCollapsed && (
                  <div className="animate-wipe-in border-t border-[#E7E2D8] divide-y divide-[#E7E2D8]">
                    {topic.problems.map((prob) => {
                      const isAuto = prob.completionSource === 'auto';
                      const isToggling =
                        togglingKey === `${activeSheet.id}:${prob.key}`;

                      return (
                        <div
                          key={prob.key}
                          className={`flex flex-col sm:flex-row sm:items-center justify-between gap-2.5 sm:gap-3 px-4 sm:px-5 ${rowPadding} hover:bg-[#EDE9E0]/45 transition-colors`}
                        >
                          <div className="flex items-center gap-3 min-w-0">
                            <button
                              type="button"
                              disabled={isAuto || isToggling}
                              onClick={() =>
                                void handleToggleProblem(activeSheet.id, prob)
                              }
                              title={
                                isAuto
                                  ? 'Automatically marked solved from your synced profile'
                                  : prob.completed
                                    ? 'Mark as unsolved'
                                    : 'Mark as solved'
                              }
                              aria-label={`Toggle ${prob.title}`}
                              className={`flex h-5 w-5 shrink-0 items-center justify-center rounded-[6px] border transition-colors ${
                                prob.completed
                                  ? 'border-[#141517] bg-[#141517] text-[#FAF8F3]'
                                  : 'border-[#C5BEB0] bg-[#FAF8F3] hover:border-[#141517]'
                              } ${isAuto ? 'cursor-default opacity-85' : 'cursor-pointer'}`}
                            >
                              {prob.completed && (
                                <Check className="animate-icon-blur h-3.5 w-3.5" />
                              )}
                            </button>

                            <div className="min-w-0 flex flex-wrap items-center gap-x-2.5 gap-y-1">
                              <PlatformDotLabel
                                platformId={prob.platformId}
                                compact
                              />
                              <span
                                className={`text-[13px] font-medium truncate ${
                                  prob.completed
                                    ? 'line-through text-[#75777E]'
                                    : 'text-[#141517]'
                                }`}
                              >
                                {prob.title}
                              </span>
                              {isAuto && (
                                <span className="rounded-full bg-[#AFC072]/45 px-2 py-0.5 font-mono text-[10px] text-[#141517]">
                                  Auto
                                </span>
                              )}
                              {recentlySavedKey === `${activeSheet.id}:${prob.key}` && (
                                <span className="animate-icon-blur rounded-full bg-[#141517] px-2 py-0.5 font-mono text-[10px] text-[#F3D96B]">
                                  Saved
                                </span>
                              )}
                            </div>
                          </div>

                          <div className="flex items-center gap-2.5 shrink-0">
                            <DifficultyBadge difficulty={prob.difficulty} />
                            <a
                              href={prob.url}
                              target="_blank"
                              rel="noreferrer"
                              className="inline-flex h-[28px] items-center gap-1 rounded-full border border-[#DDD7CB] bg-[#FAF8F3] px-3 text-[11px] font-medium text-[#141517] hover:bg-[#141517] hover:text-[#FAF8F3] transition-colors"
                            >
                              <span>Solve</span>
                              <ExternalLink className="h-3 w-3" />
                            </a>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                )}
              </div>
            );
          })
        )}
      </section>
    </div>
  );
}
