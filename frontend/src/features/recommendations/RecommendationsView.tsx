import { useState } from 'react';
import { Compass, ExternalLink, GitCompareArrows, Plus } from 'lucide-react';
import type { ConnectedProfile, RecommendationItem } from '@bakacodes/shared';
import type { NavSection } from '../../components/layout/AppShell.js';
import { PlatformDotLabel } from '../../components/icons/platforms/PlatformIcon.js';
import { DifficultyBadge } from '../../components/shared/StatusBadge.js';
import { IndexedHeader } from '../../components/shared/IndexedHeader.js';

interface RecommendationsViewProps {
  hasConnectedProfiles: boolean;
  profiles: ConnectedProfile[];
  recommendations: RecommendationItem[];
  isLoading: boolean;
  onNavigate: (section: NavSection) => void;
  onInspectSimilar: (problemId: string) => void;
}

type GoalMode = 'balanced' | 'weak_topic' | 'next_technique' | 'cross_platform_bridge';

const CARD_PASTEL: Record<RecommendationItem['category'], string> = {
  weak_topic: 'bg-[#F3D96B]/45',
  next_technique: 'bg-[#B9CBEF]/50',
  difficulty_progression: 'bg-[#AFC072]/45',
  cross_platform_bridge: 'bg-[#F5BCE0]/45',
};

export function RecommendationsView({
  hasConnectedProfiles,
  profiles,
  recommendations,
  isLoading,
  onNavigate,
  onInspectSimilar,
}: RecommendationsViewProps) {
  const [goalMode, setGoalMode] = useState<GoalMode>('balanced');

  if (isLoading) {
    return (
      <div className="p-8 text-center font-mono text-[12px] text-[#75777E]">
        Evaluating profile signals…
      </div>
    );
  }

  if (!hasConnectedProfiles) {
    return (
      <div className="bg-dot-matrix rounded-[20px] border border-[#DDD7CB] p-6 sm:p-10 min-h-[360px] flex items-center justify-center">
        <div className="w-full max-w-[520px] rounded-[20px] border border-[#DDD7CB] bg-[#FAF8F3] p-6 space-y-4">
          <span className="inline-block rounded-full bg-[#F5BCE0] px-2.5 py-0.5 font-mono text-[11px] font-medium text-[#141517]">
            00 / Profile Required
          </span>
          <h2 className="text-[18px] font-semibold text-[#141517]">
            Connect a coding profile to unlock explainable recommendations
          </h2>
          <p className="text-[13px] leading-[20px] text-[#4E5056]">
            BakaCodes refuses to generate random problem lists and call them intelligent.
            Connect at least one profile so the engine can analyze your verified solved
            volume, recent submissions, and unpractised topics.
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

  const filtered =
    goalMode === 'balanced'
      ? recommendations
      : recommendations.filter((r) => r.category === goalMode);

  const displayList = filtered.length > 0 ? filtered : recommendations;

  return (
    <div className="space-y-6">
      <section className="flex flex-wrap items-center justify-between gap-3 rounded-[20px] border border-[#DDD7CB] bg-[#FAF8F3] p-3.5">
        <div
          role="group"
          aria-label="Practice goal mode"
          className="flex flex-wrap items-center gap-1.5"
        >
          {(
            [
              { id: 'balanced', label: 'Balanced Queue' },
              { id: 'weak_topic', label: 'Weak-Topic Repair' },
              { id: 'next_technique', label: 'Technique Step-Up' },
              { id: 'cross_platform_bridge', label: 'Cross-Platform' },
            ] as const
          ).map((mode) => (
            <button
              key={mode.id}
              type="button"
              onClick={() => setGoalMode(mode.id)}
              className={`h-[34px] rounded-full px-3.5 font-mono text-[11px] transition-colors ${
                goalMode === mode.id
                  ? 'bg-[#141517] text-[#FAF8F3] font-semibold'
                  : 'border border-[#DDD7CB] bg-[#F4F1EA] text-[#4E5056] hover:text-[#141517]'
              }`}
            >
              {mode.label}
            </button>
          ))}
        </div>

        <span className="font-mono text-[11px] text-[#75777E]">
          {displayList.length} explainable items
        </span>
      </section>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        <div className="lg:col-span-8 space-y-4">
          <IndexedHeader index="01" title="Deliberate Practice Queue" />

          <div className="space-y-3">
            {displayList.map((rec) => (
              <article
                key={rec.problem.id}
                className={`rounded-[20px] border border-[#DDD7CB] p-4 sm:p-5 space-y-3 ${
                  CARD_PASTEL[rec.category]
                }`}
              >
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                  <div className="flex items-center gap-2.5 flex-wrap">
                    <PlatformDotLabel platformId={rec.problem.platformId} />
                    <span className="font-mono text-[11px] text-[#5C5E63]">
                      {rec.problem.externalProblemId}
                    </span>
                    <DifficultyBadge
                      difficulty={rec.problem.difficulty}
                      rating={rec.problem.platformRating}
                    />
                  </div>

                  <div className="flex items-center gap-2">
                    <a
                      href={rec.problem.url}
                      target="_blank"
                      rel="noreferrer"
                      className="inline-flex h-[30px] items-center gap-1 rounded-full bg-[#141517] px-3 text-[12px] font-medium text-[#FAF8F3] hover:bg-[#242629]"
                    >
                      Start
                      <ExternalLink className="h-3 w-3" aria-hidden="true" />
                    </a>
                    <button
                      type="button"
                      onClick={() => onInspectSimilar(rec.problem.id)}
                      className="inline-flex h-[30px] items-center gap-1 rounded-full bg-[#FAF8F3] px-3 text-[12px] font-medium text-[#141517] hover:bg-[#EDE9E0]"
                    >
                      <GitCompareArrows className="h-3 w-3" aria-hidden="true" />
                      Similar
                    </button>
                  </div>
                </div>

                <h3 className="text-[16px] font-semibold text-[#141517]">
                  {rec.problem.title}
                </h3>

                <div className="rounded-[12px] bg-[#FAF8F3] px-3.5 py-2.5 space-y-1">
                  <div className="flex items-center gap-2 text-[12px] font-semibold text-[#141517]">
                    <Compass className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                    <span>{rec.headline}</span>
                  </div>
                  <p className="text-[12px] leading-[18px] text-[#4E5056] pl-5">
                    {rec.reasons.join(' ')}
                  </p>
                </div>

                {rec.basedOn.length > 0 && (
                  <div className="flex flex-wrap gap-1.5">
                    {rec.basedOn.map((sig) => (
                      <span
                        key={sig}
                        className="rounded-full bg-[#FAF8F3]/80 px-2.5 py-0.5 font-mono text-[10px] text-[#4E5056]"
                      >
                        {sig}
                      </span>
                    ))}
                  </div>
                )}
              </article>
            ))}
          </div>
        </div>

        <aside className="lg:col-span-4 rounded-[20px] border border-[#DDD7CB] bg-[#FAF8F3] p-5 space-y-4">
          <IndexedHeader index="02" title="Signal Attribution" />
          <p className="text-[12px] leading-[18px] text-[#5C5E63]">
            Recommendations are deterministically ranked using verified data from your
            connected platforms:
          </p>
          <ul className="space-y-2">
            {profiles.map((p) => (
              <li
                key={p.id}
                className="flex items-center justify-between rounded-full bg-[#EDE9E0] px-3.5 py-2 text-[12px]"
              >
                <PlatformDotLabel platformId={p.platformId} />
                <span className="font-mono text-[11px] text-[#4E5056]">
                  @{p.username}
                </span>
              </li>
            ))}
          </ul>
        </aside>
      </div>
    </div>
  );
}
