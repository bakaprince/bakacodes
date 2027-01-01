import { useEffect, useMemo, useRef, useState } from 'react';
import { ArrowRight, GitCompareArrows, Search, X } from 'lucide-react';
import { SEED_PROBLEMS, type ProblemRecord } from '@bakacodes/shared';
import { PlatformDotLabel } from '../icons/platforms/PlatformIcon.js';
import { DifficultyBadge } from './StatusBadge.js';

type SearchScope = 'problems' | 'topics' | 'similar';

interface CommandSearchModalProps {
  open: boolean;
  initialScope?: SearchScope;
  onClose: () => void;
  onSelectProblem: (problem: ProblemRecord) => void;
  onFindSimilar: (problemId: string) => void;
  onSelectTopic: (topic: string) => void;
}

export function CommandSearchModal({
  open,
  initialScope = 'problems',
  onClose,
  onSelectProblem,
  onFindSimilar,
  onSelectTopic,
}: CommandSearchModalProps) {
  const [scope, setScope] = useState<SearchScope>(initialScope);
  const [query, setQuery] = useState('');
  const [activeIndex, setActiveIndex] = useState(0);
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (open) {
      setScope(initialScope);
      setQuery('');
      setActiveIndex(0);
      setTimeout(() => inputRef.current?.focus(), 20);
    }
  }, [open, initialScope]);

  const allTopics = useMemo(
    () => Array.from(new Set(SEED_PROBLEMS.flatMap((p) => p.topics))).sort(),
    []
  );

  const problemResults = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return SEED_PROBLEMS.slice(0, 8);
    return SEED_PROBLEMS.filter(
      (p) =>
        p.title.toLowerCase().includes(q) ||
        p.externalProblemId.toLowerCase().includes(q) ||
        p.algorithms.some((a) => a.toLowerCase().includes(q)) ||
        p.topics.some((t) => t.toLowerCase().includes(q))
    ).slice(0, 10);
  }, [query]);

  const topicResults = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return allTopics.slice(0, 10);
    return allTopics.filter((t) => t.toLowerCase().includes(q)).slice(0, 10);
  }, [allTopics, query]);

  const itemCount = scope === 'topics' ? topicResults.length : problemResults.length;

  useEffect(() => {
    if (!open) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        e.preventDefault();
        onClose();
      } else if (e.key === 'ArrowDown') {
        e.preventDefault();
        setActiveIndex((i) => (itemCount > 0 ? (i + 1) % itemCount : 0));
      } else if (e.key === 'ArrowUp') {
        e.preventDefault();
        setActiveIndex((i) => (itemCount > 0 ? (i - 1 + itemCount) % itemCount : 0));
      } else if (e.key === 'Enter' && itemCount > 0) {
        e.preventDefault();
        if (scope === 'topics') {
          const topic = topicResults[activeIndex];
          if (topic) {
            onSelectTopic(topic);
            onClose();
          }
        } else {
          const prob = problemResults[activeIndex];
          if (prob) {
            if (scope === 'similar') {
              onFindSimilar(prob.id);
            } else {
              onSelectProblem(prob);
            }
            onClose();
          }
        }
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [
    open,
    itemCount,
    scope,
    topicResults,
    problemResults,
    activeIndex,
    onClose,
    onSelectTopic,
    onFindSimilar,
    onSelectProblem,
  ]);

  if (!open) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-start justify-center pt-[12vh] px-4"
      role="dialog"
      aria-modal="true"
      aria-label="Scoped command search"
    >
      <div
        className="fixed inset-0 bg-[#141517]/50 backdrop-blur-[2px]"
        onClick={onClose}
        aria-hidden="true"
      />
      <div className="relative w-full max-w-[600px] rounded-[18px] border border-[#DDD7CB] bg-[#FAF8F3] shadow-2xl overflow-hidden">
        <div className="flex items-center gap-3 border-b border-[#E7E2D8] px-4 py-3">
          <div className="flex h-7 w-7 items-center justify-center rounded-full bg-[#F5BCE0] text-[#141517] shrink-0">
            <Search className="h-3.5 w-3.5" aria-hidden="true" />
          </div>
          <input
            ref={inputRef}
            type="text"
            value={query}
            onChange={(e) => {
              setQuery(e.target.value);
              setActiveIndex(0);
            }}
            placeholder={
              scope === 'topics'
                ? 'Search DSA topics (e.g. Binary Search, Graphs)...'
                : scope === 'similar'
                  ? 'Pick an anchor problem to inspect conceptual similarity...'
                  : 'Search problems by title, ID, algorithm, or tag...'
            }
            className="flex-1 bg-transparent text-[14px] text-[#141517] placeholder:text-[#75777E] focus:outline-none"
          />
          <button
            type="button"
            onClick={onClose}
            aria-label="Close command search"
            className="rounded-full p-1.5 text-[#75777E] hover:bg-[#EDE9E0] hover:text-[#141517]"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <div className="flex items-center justify-between border-b border-[#E7E2D8] bg-[#F4F1EA] px-4 py-2">
          <div className="flex items-center gap-1.5">
            <span className="font-mono text-[11px] text-[#75777E] mr-1">In:</span>
            {(['problems', 'topics', 'similar'] as const).map((s) => (
              <button
                key={s}
                type="button"
                onClick={() => {
                  setScope(s);
                  setActiveIndex(0);
                }}
                className={`rounded-full px-3 py-0.5 text-[11px] font-medium capitalize transition-colors ${
                  scope === s
                    ? 'bg-[#141517] text-[#FAF8F3]'
                    : 'bg-[#FAF8F3] text-[#4E5056] border border-[#DDD7CB] hover:text-[#141517]'
                }`}
              >
                {s}
              </button>
            ))}
          </div>
          <span className="hidden sm:inline font-mono text-[11px] text-[#75777E]">
            ↑↓ navigate · ↵ select · esc
          </span>
        </div>

        <div className="max-h-[340px] overflow-y-auto divide-y divide-[#E7E2D8]">
          {scope === 'topics' ? (
            topicResults.length === 0 ? (
              <div className="p-6 text-center text-[13px] text-[#75777E]">
                No matching topics found.
              </div>
            ) : (
              topicResults.map((topic, idx) => (
                <button
                  key={topic}
                  type="button"
                  onClick={() => {
                    onSelectTopic(topic);
                    onClose();
                  }}
                  className={`w-full flex items-center justify-between px-4 py-2.5 text-left text-[13px] transition-colors ${
                    idx === activeIndex
                      ? 'bg-[#F5BCE0]/45 text-[#141517] font-medium'
                      : 'text-[#141517] hover:bg-[#EDE9E0]'
                  }`}
                >
                  <span>{topic}</span>
                  <ArrowRight className="h-3.5 w-3.5 text-[#5C5E63]" aria-hidden="true" />
                </button>
              ))
            )
          ) : problemResults.length === 0 ? (
            <div className="p-6 text-center text-[13px] text-[#75777E]">
              No problems match &ldquo;{query}&rdquo;.
            </div>
          ) : (
            problemResults.map((p, idx) => (
              <button
                key={p.id}
                type="button"
                onClick={() => {
                  if (scope === 'similar') {
                    onFindSimilar(p.id);
                  } else {
                    onSelectProblem(p);
                  }
                  onClose();
                }}
                className={`w-full flex items-center justify-between gap-3 px-4 py-2.5 text-left transition-colors ${
                  idx === activeIndex
                    ? 'bg-[#F5BCE0]/45'
                    : 'hover:bg-[#EDE9E0]'
                }`}
              >
                <div className="flex items-center gap-2.5 min-w-0">
                  <PlatformDotLabel platformId={p.platformId} compact />
                  <span className="font-mono text-[12px] text-[#75777E] shrink-0">
                    {p.externalProblemId}
                  </span>
                  <span className="truncate text-[13px] font-medium text-[#141517]">
                    {p.title}
                  </span>
                </div>
                <div className="flex items-center gap-2 shrink-0">
                  <DifficultyBadge difficulty={p.difficulty} rating={p.platformRating} />
                  {scope === 'similar' && (
                    <GitCompareArrows
                      className="h-3.5 w-3.5 text-[#141517]"
                      aria-hidden="true"
                    />
                  )}
                </div>
              </button>
            ))
          )}
        </div>
      </div>
    </div>
  );
}
