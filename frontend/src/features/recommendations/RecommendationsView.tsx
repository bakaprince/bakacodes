import { useState } from 'react';
import {
  Compass,
  ExternalLink,
  GitCompareArrows,
  Plus,
  RotateCcw,
} from 'lucide-react';
import type {
  ConnectedProfile,
  PlatformId,
  RecommendationItem,
  RevisionProblemItem,
  UserPracticeLevel,
} from '@bakacodes/shared';
import type { NavSection } from '../../components/layout/AppShell.js';
import {
  PLATFORM_CARD_TINTS,
  PlatformDotLabel,
} from '../../components/icons/platforms/PlatformIcon.js';
import { DifficultyBadge } from '../../components/shared/StatusBadge.js';
import { IndexedHeader } from '../../components/shared/IndexedHeader.js';
import { Skeleton } from '../../components/shared/Skeleton.js';

interface RecommendationsViewProps {
  hasConnectedProfiles: boolean;
  userLevel: UserPracticeLevel;
  profiles: ConnectedProfile[];
  recommendations: RecommendationItem[];
  revisionProblems: RevisionProblemItem[];
  isLoading: boolean;
  onNavigate: (section: NavSection) => void;
  onInspectSimilar: (problemId: string) => void;
}

type QueueTab = 'new' | 'revision';
type GoalMode = 'balanced' | 'weak_topic' | 'next_technique' | 'cross_platform_bridge';

export function RecommendationsView({
  hasConnectedProfiles,
  userLevel,
  profiles,
  recommendations,
  revisionProblems,
  isLoading,
  onNavigate,
  onInspectSimilar,
}: RecommendationsViewProps) {
  const [activeTab, setActiveTab] = useState<QueueTab>('new');
  const [goalMode, setGoalMode] = useState<GoalMode>('balanced');

  if (isLoading) {
    return (
      <div className="space-y-4" aria-busy="true" aria-label="Loading recommendations">
        <Skeleton className="h-[72px] rounded-[20px] bg-[#EDE9E0]" />
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {[1, 2, 3, 4].map((i) => (
            <Skeleton key={i} className="h-[188px] rounded-[20px] bg-[#EDE9E0]" />
          ))}
        </div>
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
            Connect a coding profile to unlock recommendations & revision
          </h2>
          <p className="text-[13px] leading-[20px] text-[#4E5056]">
            BakaCodes never recommends problems you have already solved. Connect at least
            one profile so we can calibrate your level, exclude solved problems, and
            organize solved questions into Revision.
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
      {/* Top Tab Switcher: New Problems (Level-Calibrated) vs. Revision (Already Solved) */}
      <section className="flex flex-wrap items-center justify-between gap-3 rounded-[20px] border border-[#DDD7CB] bg-[#FAF8F3] p-3.5">
        <div className="flex items-center gap-2">
          <div className="flex items-center gap-1 rounded-full bg-[#EDE9E0] p-1">
            <button
              type="button"
              onClick={() => setActiveTab('new')}
              className={`rounded-full px-4 py-1.5 text-[12px] font-medium transition-colors ${
                activeTab === 'new'
                  ? 'bg-[#141517] text-[#FAF8F3]'
                  : 'text-[#4E5056] hover:text-[#141517]'
              }`}
            >
              New For You ({recommendations.length})
            </button>
            <button
              type="button"
              onClick={() => setActiveTab('revision')}
              className={`inline-flex items-center gap-1.5 rounded-full px-4 py-1.5 text-[12px] font-medium transition-colors ${
                activeTab === 'revision'
                  ? 'bg-[#141517] text-[#FAF8F3]'
                  : 'text-[#4E5056] hover:text-[#141517]'
              }`}
            >
              <RotateCcw className="h-3 w-3" aria-hidden="true" />
              Revision ({revisionProblems.length})
            </button>
          </div>

          <span className="rounded-full bg-[#AFC072]/50 px-3 py-1 font-mono text-[11px] font-semibold uppercase text-[#141517]">
            Level: {userLevel}
          </span>
        </div>

        {activeTab === 'new' && (
          <div
            role="group"
            aria-label="Practice goal mode"
            className="flex flex-wrap items-center gap-1.5"
          >
            {(
              [
                { id: 'balanced', label: 'Balanced' },
                { id: 'weak_topic', label: 'Weak Topics' },
                { id: 'next_technique', label: 'Techniques' },
                { id: 'cross_platform_bridge', label: 'Cross-Platform' },
              ] as const
            ).map((mode) => (
              <button
                key={mode.id}
                type="button"
                onClick={() => setGoalMode(mode.id)}
                className={`h-[30px] rounded-full px-3 font-mono text-[11px] transition-colors ${
                  goalMode === mode.id
                    ? 'bg-[#141517] text-[#FAF8F3] font-semibold'
                    : 'border border-[#DDD7CB] bg-[#F4F1EA] text-[#4E5056] hover:text-[#141517]'
                }`}
              >
                {mode.label}
              </button>
            ))}
          </div>
        )}
      </section>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        <div className="lg:col-span-8 space-y-4">
          {activeTab === 'new' ? (
            <>
              <IndexedHeader
                index="01"
                title="New Problems Calibrated to Your Level"
                rightMeta={
                  <span className="font-mono text-[11px] text-[#75777E]">
                    Solved excluded
                  </span>
                }
              />

              <div className="space-y-3">
                {displayList.map((rec) => (
                  <article
                    key={rec.problem.id}
                    className={`rounded-[20px] border p-4 sm:p-5 space-y-3 ${
                      PLATFORM_CARD_TINTS[rec.problem.platformId as PlatformId]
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
                          Solve New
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
                  </article>
                ))}
              </div>
            </>
          ) : (
            <>
              <IndexedHeader
                index="01"
                title="Revision — Already Solved Problems"
                rightMeta={
                  <span className="font-mono text-[11px] text-[#75777E]">
                    {revisionProblems.length} solved
                  </span>
                }
              />

              {revisionProblems.length === 0 ? (
                <div className="rounded-[20px] border border-[#DDD7CB] bg-[#FAF8F3] p-6 text-[13px] text-[#5C5E63]">
                  No recent accepted submissions were returned by your connected platforms yet.
                </div>
              ) : (
                <div className="space-y-2.5">
                  {revisionProblems.map((item) => (
                    <article
                      key={item.id}
                      className="rounded-[18px] border border-[#DDD7CB] bg-[#FAF8F3] p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3"
                    >
                      <div className="min-w-0 space-y-1">
                        <div className="flex items-center gap-2 flex-wrap">
                          <PlatformDotLabel platformId={item.platformId} />
                          <span className="rounded-full bg-[#AFC072]/45 px-2 py-0.5 font-mono text-[10px] font-semibold text-[#141517]">
                            SOLVED ({item.verdict})
                          </span>
                          <span className="font-mono text-[11px] text-[#75777E]">
                            {new Date(item.submittedAt).toLocaleDateString('en-US', {
                              month: 'short',
                              day: 'numeric',
                            })}
                          </span>
                        </div>
                        <h3 className="text-[14px] font-semibold text-[#141517] truncate">
                          {item.problemTitle}
                        </h3>
                      </div>

                      <div className="flex items-center gap-2 shrink-0">
                        {item.problemUrl && (
                          <a
                            href={item.problemUrl}
                            target="_blank"
                            rel="noreferrer"
                            className="inline-flex h-[30px] items-center gap-1 rounded-full bg-[#141517] px-3 text-[12px] font-medium text-[#FAF8F3]"
                          >
                            Revisit
                            <ExternalLink className="h-3 w-3" />
                          </a>
                        )}
                        {item.catalogProblem && (
                          <button
                            type="button"
                            onClick={() => onInspectSimilar(item.catalogProblem!.id)}
                            className="inline-flex h-[30px] items-center gap-1 rounded-full bg-[#F5BCE0] px-3 text-[12px] font-medium text-[#141517]"
                          >
                            <GitCompareArrows className="h-3 w-3" />
                            Cross-Platform Similar
                          </button>
                        )}
                      </div>
                    </article>
                  ))}
                </div>
              )}
            </>
          )}
        </div>

        <aside className="lg:col-span-4 rounded-[20px] border border-[#DDD7CB] bg-[#FAF8F3] p-5 space-y-4">
          <IndexedHeader index="02" title="Signal Attribution" />
          <p className="text-[12px] leading-[18px] text-[#5C5E63]">
            Recommendations exclude solved questions and calibrate difficulty to your{' '}
            <strong className="text-[#141517] capitalize">{userLevel}</strong> level.
            Solved problems move to <strong>Revision</strong>.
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
