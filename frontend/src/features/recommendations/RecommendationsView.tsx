import { ExternalLink, GitCompareArrows, Plus, Sparkles } from 'lucide-react';
import type { RecommendationItem } from '@bakacodes/shared';
import type { NavSection } from '../../components/layout/AppShell.js';
import { DifficultyBadge } from '../../components/shared/StatusBadge.js';
import { PlatformTag } from '../../components/shared/PlatformTag.js';

interface RecommendationsViewProps {
  hasConnectedProfiles: boolean;
  recommendations: RecommendationItem[];
  isLoading: boolean;
  onNavigate: (section: NavSection) => void;
  onInspectSimilar: (problemId: string) => void;
}

const CATEGORY_LABELS: Record<RecommendationItem['category'], string> = {
  next_technique: 'TECHNIQUE PROGRESSION',
  weak_topic: 'TOPIC GAP',
  difficulty_progression: 'DIFFICULTY STEP',
  cross_platform_bridge: 'CROSS-PLATFORM BRIDGE',
};

export function RecommendationsView({
  hasConnectedProfiles,
  recommendations,
  isLoading,
  onNavigate,
  onInspectSimilar,
}: RecommendationsViewProps) {
  if (isLoading) {
    return (
      <div className="p-8 text-center text-xs text-[#929AA5]">
        Evaluating profile signals...
      </div>
    );
  }

  if (!hasConnectedProfiles) {
    return (
      <section className="rounded-md border border-[#252B32] bg-[#13171C] p-6 sm:p-8 max-w-2xl">
        <div className="flex items-center gap-2 text-[#C4F36B]">
          <Sparkles className="h-4 w-4" aria-hidden="true" />
          <span className="font-mono text-xs uppercase tracking-wider">
            Profile Data Required
          </span>
        </div>
        <h2 className="mt-2 text-lg font-semibold text-[#F4F5F6]">
          Connect a coding profile for personalized recommendations
        </h2>
        <p className="mt-2 text-xs leading-relaxed text-[#929AA5]">
          BakaCodes refuses to generate random problem lists and label them as intelligent
          recommendations. Connect at least one profile so the engine can analyze your
          verified solved counts, recent submissions, and unpracticed topics.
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

  return (
    <div className="space-y-5">
      <div className="rounded-md border border-[#252B32] bg-[#13171C] p-4 text-xs text-[#929AA5]">
        Deterministic recommendations derived from your connected profiles&apos; verified
        solved volume, recent accepted activity, and topic coverage. Every item includes the
        exact reasoning behind it.
      </div>

      <div className="space-y-3">
        {recommendations.map((rec) => (
          <article
            key={rec.problem.id}
            className="rounded-md border border-[#252B32] bg-[#13171C] p-4 sm:p-5 space-y-3"
          >
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <div className="flex items-center gap-2 flex-wrap">
                <span className="rounded border border-[#C4F36B]/30 bg-[#C4F36B]/10 px-2 py-0.5 font-mono text-[10px] text-[#C4F36B]">
                  {CATEGORY_LABELS[rec.category]}
                </span>
                <PlatformTag platformId={rec.problem.platformId} compact />
                <DifficultyBadge difficulty={rec.problem.difficulty} />
                <a
                  href={rec.problem.url}
                  target="_blank"
                  rel="noreferrer"
                  className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#F4F5F6] hover:text-[#C4F36B]"
                >
                  {rec.problem.externalProblemId} · {rec.problem.title}
                  <ExternalLink className="h-3.5 w-3.5 text-[#929AA5]" aria-hidden="true" />
                </a>
              </div>

              <button
                type="button"
                onClick={() => onInspectSimilar(rec.problem.id)}
                className="inline-flex items-center gap-1.5 self-start sm:self-auto rounded border border-[#252B32] bg-[#1B2128] px-2.5 py-1 text-xs font-medium text-[#F4F5F6] hover:border-[#C4F36B]/50"
              >
                <GitCompareArrows className="h-3.5 w-3.5 text-[#C4F36B]" aria-hidden="true" />
                Find Similar
              </button>
            </div>

            <p className="text-sm font-medium text-[#F4F5F6]">{rec.headline}</p>

            <ul className="space-y-1 text-xs text-[#929AA5]">
              {rec.reasons.map((reason) => (
                <li key={reason} className="flex items-start gap-2">
                  <span className="text-[#C4F36B]" aria-hidden="true">
                    →
                  </span>
                  <span>{reason}</span>
                </li>
              ))}
            </ul>

            {rec.basedOn.length > 0 && (
              <div className="flex flex-wrap gap-1.5 pt-1">
                {rec.basedOn.map((signal) => (
                  <span
                    key={signal}
                    className="rounded border border-[#252B32] bg-[#0B0D10] px-2 py-0.5 font-mono text-[11px] text-[#929AA5]"
                  >
                    {signal}
                  </span>
                ))}
              </div>
            )}
          </article>
        ))}
      </div>
    </div>
  );
}
