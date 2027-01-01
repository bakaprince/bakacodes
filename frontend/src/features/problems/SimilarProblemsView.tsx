import { useEffect, useState } from 'react';
import { ExternalLink, GitCompareArrows } from 'lucide-react';
import { SEED_PROBLEMS } from '@bakacodes/shared';
import { api, type SimilarProblemsResponse } from '../../services/api.js';
import { DifficultyBadge } from '../../components/shared/StatusBadge.js';
import { PlatformTag } from '../../components/shared/PlatformTag.js';

interface SimilarProblemsViewProps {
  selectedProblemId: string;
  onSelectProblem: (id: string) => void;
}

export function SimilarProblemsView({
  selectedProblemId,
  onSelectProblem,
}: SimilarProblemsViewProps) {
  const [data, setData] = useState<SimilarProblemsResponse | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let cancelled = false;
    setIsLoading(true);
    setError(null);

    api
      .getSimilarProblems(selectedProblemId)
      .then((res) => {
        if (!cancelled) setData(res);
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

  return (
    <div className="space-y-6">
      <section className="rounded-md border border-[#252B32] bg-[#13171C] p-5">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <h2 className="text-sm font-semibold text-[#F4F5F6]">
              Conceptual Similarity Explorer
            </h2>
            <p className="mt-1 text-xs text-[#929AA5]">
              {data?.methodology ??
                'Matches problems across platforms by algorithm, solving technique, data structure, and complexity.'}
            </p>
          </div>
          <div className="sm:w-72">
            <label htmlFor="similar-source-select" className="sr-only">
              Select reference problem
            </label>
            <select
              id="similar-source-select"
              value={selectedProblemId}
              onChange={(e) => onSelectProblem(e.target.value)}
              className="w-full rounded-md border border-[#252B32] bg-[#0B0D10] px-3 py-2 text-xs text-[#F4F5F6]"
            >
              {SEED_PROBLEMS.map((p) => (
                <option key={p.id} value={p.id}>
                  [{p.platformId.toUpperCase()}] {p.externalProblemId} — {p.title}
                </option>
              ))}
            </select>
          </div>
        </div>

        {data?.source && (
          <div className="mt-4 rounded border border-[#252B32] bg-[#0B0D10] p-4 space-y-2.5">
            <div className="flex items-center justify-between gap-3 flex-wrap">
              <div className="flex items-center gap-2 flex-wrap">
                <PlatformTag platformId={data.source.platformId} />
                <DifficultyBadge difficulty={data.source.difficulty} />
                <a
                  href={data.source.url}
                  target="_blank"
                  rel="noreferrer"
                  className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#F4F5F6] hover:text-[#C4F36B]"
                >
                  {data.source.title}
                  <ExternalLink className="h-3.5 w-3.5 text-[#929AA5]" aria-hidden="true" />
                </a>
              </div>
              <span className="font-mono text-xs text-[#929AA5]">
                Time: {data.source.expectedTimeComplexity} · Space:{' '}
                {data.source.expectedSpaceComplexity}
              </span>
            </div>
            <p className="text-xs text-[#929AA5]">{data.source.summary}</p>
            <div className="flex flex-wrap gap-1.5 pt-1 text-[11px]">
              {data.source.algorithms.map((a) => (
                <span
                  key={a}
                  className="rounded border border-[#C4F36B]/30 bg-[#C4F36B]/10 px-2 py-0.5 text-[#C4F36B]"
                >
                  {a}
                </span>
              ))}
              {data.source.techniques.map((t) => (
                <span
                  key={t}
                  className="rounded border border-[#252B32] bg-[#13171C] px-2 py-0.5 text-[#F4F5F6]"
                >
                  {t}
                </span>
              ))}
              {data.source.dataStructures.map((d) => (
                <span
                  key={d}
                  className="rounded border border-[#252B32] bg-[#13171C] px-2 py-0.5 text-[#929AA5]"
                >
                  {d}
                </span>
              ))}
            </div>
          </div>
        )}
      </section>

      {error && (
        <div
          role="alert"
          className="rounded border border-rose-500/30 bg-rose-500/10 p-4 text-xs text-rose-300"
        >
          {error}
        </div>
      )}

      {isLoading ? (
        <div className="p-8 text-center text-xs text-[#929AA5]">
          Computing structural similarity...
        </div>
      ) : data && data.matches.length === 0 ? (
        <div className="rounded-md border border-[#252B32] bg-[#13171C] p-6 text-xs text-[#929AA5]">
          No conceptual matches above the similarity threshold (22%) were found in the
          current catalog. BakaCodes refuses to show unrelated problems merely because they
          share a generic tag.
        </div>
      ) : (
        <section className="space-y-3">
          {data?.matches.map((match) => (
            <article
              key={match.problem.id}
              className="rounded-md border border-[#252B32] bg-[#13171C] p-4 sm:p-5 space-y-3"
            >
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                <div className="flex items-center gap-2.5 flex-wrap">
                  <PlatformTag platformId={match.problem.platformId} />
                  <DifficultyBadge difficulty={match.problem.difficulty} />
                  <a
                    href={match.problem.url}
                    target="_blank"
                    rel="noreferrer"
                    className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#F4F5F6] hover:text-[#C4F36B]"
                  >
                    {match.problem.externalProblemId} · {match.problem.title}
                    <ExternalLink className="h-3.5 w-3.5 text-[#929AA5]" aria-hidden="true" />
                  </a>
                </div>

                <div className="flex items-center gap-2 shrink-0">
                  <GitCompareArrows className="h-3.5 w-3.5 text-[#C4F36B]" aria-hidden="true" />
                  <span className="font-mono text-sm font-semibold tabular-nums text-[#C4F36B]">
                    {match.score}% match
                  </span>
                </div>
              </div>

              <p className="text-xs text-[#929AA5]">{match.problem.summary}</p>

              <div className="rounded border border-[#252B32] bg-[#0B0D10] p-3">
                <p className="text-[11px] font-medium uppercase tracking-wider text-[#929AA5]">
                  Why it is similar
                </p>
                <ul className="mt-1.5 space-y-1 text-xs text-[#F4F5F6]">
                  {match.reasons.map((r) => (
                    <li key={r} className="flex items-start gap-2">
                      <span className="text-[#C4F36B]" aria-hidden="true">
                        •
                      </span>
                      <span>{r}</span>
                    </li>
                  ))}
                </ul>
              </div>

              <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 pt-1 text-[11px]">
                <div className="rounded border border-[#252B32] bg-[#0B0D10] px-2.5 py-1.5">
                  <span className="text-[#929AA5]">Algorithm:</span>{' '}
                  <span className="font-mono text-[#F4F5F6]">
                    {Math.round(match.breakdown.algorithmOverlap * 100)}%
                  </span>
                </div>
                <div className="rounded border border-[#252B32] bg-[#0B0D10] px-2.5 py-1.5">
                  <span className="text-[#929AA5]">Technique:</span>{' '}
                  <span className="font-mono text-[#F4F5F6]">
                    {Math.round(match.breakdown.techniqueOverlap * 100)}%
                  </span>
                </div>
                <div className="rounded border border-[#252B32] bg-[#0B0D10] px-2.5 py-1.5">
                  <span className="text-[#929AA5]">Data Struct:</span>{' '}
                  <span className="font-mono text-[#F4F5F6]">
                    {Math.round(match.breakdown.dataStructureOverlap * 100)}%
                  </span>
                </div>
                <div className="rounded border border-[#252B32] bg-[#0B0D10] px-2.5 py-1.5">
                  <span className="text-[#929AA5]">Complexity:</span>{' '}
                  <span className="font-mono text-[#F4F5F6]">
                    {match.problem.expectedTimeComplexity}
                  </span>
                </div>
              </div>
            </article>
          ))}
        </section>
      )}
    </div>
  );
}
