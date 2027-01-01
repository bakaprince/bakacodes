import { useEffect, useState } from 'react';
import { ExternalLink } from 'lucide-react';
import {
  SEED_PROBLEMS,
  type PlatformId,
  type ProblemRecord,
  type SimilarProblemMatch,
} from '@bakacodes/shared';
import { api, type SimilarProblemsResponse } from '../../services/api.js';
import { PlatformDotLabel } from '../../components/icons/platforms/PlatformIcon.js';
import { DifficultyBadge } from '../../components/shared/StatusBadge.js';
import { PrecisionMatchRing } from '../../components/shared/PrecisionMatchRing.js';
import { IndexedHeader } from '../../components/shared/IndexedHeader.js';
import { Skeleton } from '../../components/shared/Skeleton.js';

interface SimilarProblemsViewProps {
  selectedProblemId: string;
  connectedPlatformIds: PlatformId[];
  solvedCatalogProblems: ProblemRecord[];
  onSelectProblem: (id: string) => void;
}

export function SimilarProblemsView({
  selectedProblemId,
  connectedPlatformIds,
  solvedCatalogProblems,
  onSelectProblem,
}: SimilarProblemsViewProps) {
  const [data, setData] = useState<SimilarProblemsResponse | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [excludeSamePlatform, setExcludeSamePlatform] = useState(true);
  const [minThreshold, setMinThreshold] = useState(22);
  const [activeMatch, setActiveMatch] = useState<SimilarProblemMatch | null>(null);

  // If user has solved catalog problems and current anchor isn't set to one of them, default to their first solved problem
  useEffect(() => {
    if (
      solvedCatalogProblems.length > 0 &&
      selectedProblemId === 'lc-875' &&
      !solvedCatalogProblems.some((p) => p.id === selectedProblemId)
    ) {
      onSelectProblem(solvedCatalogProblems[0]!.id);
    }
  }, [solvedCatalogProblems, selectedProblemId, onSelectProblem]);

  useEffect(() => {
    let cancelled = false;
    setIsLoading(true);
    setError(null);

    api
      .getSimilarProblems(selectedProblemId)
      .then((res) => {
        if (!cancelled) {
          setData(res);
          setActiveMatch(res.matches[0] ?? null);
        }
      })
      .catch((err) => {
        if (!cancelled) {
          setError(err instanceof Error ? err.message : 'Failed to compute similarity.');
        }
      })
      .finally(() => {
        if (!cancelled) setIsLoading(false);
      });

    return () => {
      cancelled = true;
    };
  }, [selectedProblemId]);

  const filteredMatches = (data?.matches ?? []).filter((m) => {
    if (
      connectedPlatformIds.length > 0 &&
      !connectedPlatformIds.includes(m.problem.platformId)
    ) {
      return false;
    }
    if (excludeSamePlatform && data?.source && m.problem.platformId === data.source.platformId) {
      return false;
    }
    return m.score >= minThreshold;
  });

  const inspected =
    filteredMatches.find((m) => m.problem.id === activeMatch?.problem.id) ??
    filteredMatches[0] ??
    null;

  return (
    <div className="space-y-5">
      <section className="rounded-[20px] border border-[#DDD7CB] bg-[#FAF8F3] p-5 space-y-3">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-3">
          <div className="space-y-1">
            <div className="flex items-center gap-2 flex-wrap">
              <span className="rounded-full bg-[#F3D96B] px-2.5 py-0.5 font-mono text-[10px] font-semibold uppercase text-[#141517]">
                Anchor Problem
              </span>
              {data?.source && (
                <>
                  <PlatformDotLabel platformId={data.source.platformId} />
                  <DifficultyBadge
                    difficulty={data.source.difficulty}
                    rating={data.source.platformRating}
                  />
                </>
              )}
            </div>
            <p className="text-[16px] font-semibold text-[#141517]">
              {data?.source ? `${data.source.externalProblemId} · ${data.source.title}` : 'Loading…'}
            </p>
          </div>

          <div className="lg:w-96 space-y-1.5">
            {solvedCatalogProblems.length > 0 && (
              <div className="flex flex-wrap gap-1.5 pb-1">
                <span className="font-mono text-[10px] uppercase text-[#5C5E63] self-center mr-1">
                  Your Solved:
                </span>
                {solvedCatalogProblems.slice(0, 5).map((sp) => (
                  <button
                    key={sp.id}
                    type="button"
                    onClick={() => onSelectProblem(sp.id)}
                    className={`rounded-full px-2.5 py-0.5 font-mono text-[11px] transition-colors ${
                      selectedProblemId === sp.id
                        ? 'bg-[#141517] text-[#FAF8F3]'
                        : 'bg-[#F5BCE0]/60 text-[#141517] hover:bg-[#F5BCE0]'
                    }`}
                  >
                    {sp.title}
                  </button>
                ))}
              </div>
            )}
            <label htmlFor="anchor-select" className="sr-only">
              Change anchor problem
            </label>
            <select
              id="anchor-select"
              value={selectedProblemId}
              onChange={(e) => onSelectProblem(e.target.value)}
              className="w-full h-[38px] rounded-full border border-[#DDD7CB] bg-[#F4F1EA] px-4 font-mono text-[12px] text-[#141517]"
            >
              {SEED_PROBLEMS.map((p) => (
                <option key={p.id} value={p.id}>
                  [{p.platformId.toUpperCase()}] {p.externalProblemId} — {p.title}
                </option>
              ))}
            </select>
          </div>
        </div>

        <div className="flex flex-wrap items-center justify-between gap-3 border-t border-[#E7E2D8] pt-3">
          <div className="flex flex-wrap items-center gap-1.5">
            {data?.source.algorithms.map((a) => (
              <span
                key={a}
                className="rounded-full bg-[#141517] px-2.5 py-0.5 font-mono text-[11px] text-[#FAF8F3]"
              >
                {a}
              </span>
            ))}
            {data?.source.techniques.slice(0, 2).map((t) => (
              <span
                key={t}
                className="rounded-full bg-[#EDE9E0] px-2.5 py-0.5 text-[11px] text-[#4E5056]"
              >
                {t}
              </span>
            ))}
          </div>

          <div className="flex flex-wrap items-center gap-3 text-[12px]">
            <label className="inline-flex items-center gap-2 cursor-pointer text-[#4E5056]">
              <input
                type="checkbox"
                checked={excludeSamePlatform}
                onChange={(e) => setExcludeSamePlatform(e.target.checked)}
                className="accent-[#141517]"
              />
              <span>Cross-platform only</span>
            </label>

            <select
              aria-label="Minimum similarity threshold"
              value={minThreshold}
              onChange={(e) => setMinThreshold(Number(e.target.value))}
              className="h-[32px] rounded-full border border-[#DDD7CB] bg-[#F4F1EA] px-3 font-mono text-[11px] text-[#141517]"
            >
              <option value={22}>Threshold: &gt;= 22%</option>
              <option value={45}>Threshold: &gt;= 45%</option>
              <option value={65}>Threshold: &gt;= 65%</option>
            </select>
          </div>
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

      {isLoading ? (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 items-start" aria-busy="true" aria-label="Computing similarity">
          <div className="lg:col-span-7 space-y-2.5">
            {[1, 2, 3, 4].map((i) => (
              <Skeleton key={i} className="h-[104px] rounded-[18px] bg-[#EDE9E0]" />
            ))}
          </div>
          <Skeleton className="lg:col-span-5 h-[360px] rounded-[20px] bg-[#EDE9E0]" />
        </div>
      ) : filteredMatches.length === 0 ? (
        <div className="rounded-[20px] border border-[#DDD7CB] bg-[#FAF8F3] p-6 text-[13px] text-[#4E5056]">
          No conceptual matches meet the active threshold. BakaCodes does not treat generic
          shared tags as sufficient proof of similarity.
        </div>
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 items-start">
          <section className="lg:col-span-7 space-y-2.5">
            {filteredMatches.map((match) => {
              const isSelected = inspected?.problem.id === match.problem.id;
              return (
                <article
                  key={match.problem.id}
                  onClick={() => setActiveMatch(match)}
                  className={`rounded-[18px] border p-4 cursor-pointer transition-colors ${
                    isSelected
                      ? 'border-[#141517] bg-[#F5BCE0]/55'
                      : 'border-[#DDD7CB] bg-[#FAF8F3] hover:bg-[#EDE9E0]/60'
                  }`}
                >
                  <div className="flex items-start gap-3.5">
                    <PrecisionMatchRing score={match.score} />

                    <div className="flex-1 min-w-0 space-y-1.5">
                      <div className="flex items-center justify-between gap-2 flex-wrap">
                        <div className="flex items-center gap-2">
                          <PlatformDotLabel platformId={match.problem.platformId} />
                          <span className="font-mono text-[11px] text-[#5C5E63]">
                            {match.problem.externalProblemId}
                          </span>
                        </div>
                        <DifficultyBadge
                          difficulty={match.problem.difficulty}
                          rating={match.problem.platformRating}
                        />
                      </div>

                      <h3 className="text-[14px] font-semibold text-[#141517]">
                        {match.problem.title}
                      </h3>

                      <p className="text-[12px] leading-[18px] text-[#4E5056]">
                        {match.reasons.slice(0, 2).join(' · ')}
                      </p>
                    </div>
                  </div>
                </article>
              );
            })}
          </section>

          {inspected && data?.source && (
            <aside className="lg:col-span-5 lg:sticky lg:top-[76px] rounded-[20px] bg-[#B9CBEF] p-5 space-y-5">
              <IndexedHeader
                index="PROOF"
                title={`${inspected.problem.externalProblemId} Breakdown`}
                rightMeta={
                  <span className="rounded-full bg-[#141517] px-2.5 py-0.5 font-mono text-[11px] font-semibold text-[#FAF8F3]">
                    {inspected.score}% match
                  </span>
                }
              />

              <div className="space-y-3">
                {[
                  { label: 'Core Algorithm', val: inspected.breakdown.algorithmOverlap },
                  { label: 'Problem Technique', val: inspected.breakdown.techniqueOverlap },
                  { label: 'Data Structure', val: inspected.breakdown.dataStructureOverlap },
                  { label: 'Topic Overlap', val: inspected.breakdown.topicOverlap },
                  { label: 'Complexity Match', val: inspected.breakdown.complexityMatch },
                ].map((dim) => {
                  const pct = Math.round(dim.val * 100);
                  return (
                    <div key={dim.label} className="space-y-1">
                      <div className="flex items-center justify-between text-[12px]">
                        <span className="text-[#141517] font-medium">{dim.label}</span>
                        <span className="font-mono tabular-nums text-[#141517]">
                          {pct}%
                        </span>
                      </div>
                      <div className="h-[7px] w-full rounded-full bg-[#FAF8F3]/75 overflow-hidden">
                        <div
                          className="h-full rounded-full bg-[#141517]"
                          style={{ width: `${pct}%` }}
                        />
                      </div>
                    </div>
                  );
                })}
              </div>

              <div className="rounded-[12px] bg-[#FAF8F3] overflow-hidden">
                <table className="w-full text-left text-[12px]">
                  <thead className="border-b border-[#E7E2D8] font-mono text-[10px] uppercase text-[#75777E]">
                    <tr>
                      <th className="px-3 py-2 font-medium">Dimension</th>
                      <th className="px-3 py-2 font-medium">Anchor</th>
                      <th className="px-3 py-2 font-medium">Candidate</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-[#E7E2D8] font-mono text-[11px]">
                    <tr>
                      <td className="px-3 py-2 text-[#5C5E63]">Platform</td>
                      <td className="px-3 py-2 text-[#141517]">{data.source.platformId}</td>
                      <td className="px-3 py-2 text-[#141517]">{inspected.problem.platformId}</td>
                    </tr>
                    <tr>
                      <td className="px-3 py-2 text-[#5C5E63]">Time</td>
                      <td className="px-3 py-2 text-[#141517]">
                        {data.source.expectedTimeComplexity}
                      </td>
                      <td className="px-3 py-2 text-[#141517]">
                        {inspected.problem.expectedTimeComplexity}
                      </td>
                    </tr>
                    <tr>
                      <td className="px-3 py-2 text-[#5C5E63]">Space</td>
                      <td className="px-3 py-2 text-[#141517]">
                        {data.source.expectedSpaceComplexity}
                      </td>
                      <td className="px-3 py-2 text-[#141517]">
                        {inspected.problem.expectedSpaceComplexity}
                      </td>
                    </tr>
                  </tbody>
                </table>
              </div>

              <a
                href={inspected.problem.url}
                target="_blank"
                rel="noreferrer"
                className="inline-flex w-full h-[38px] items-center justify-center gap-2 rounded-full bg-[#141517] px-4 text-[13px] font-medium text-[#FAF8F3] hover:bg-[#242629] transition-colors"
              >
                <span>Open on {inspected.problem.platformId}</span>
                <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
              </a>
            </aside>
          )}
        </div>
      )}
    </div>
  );
}
