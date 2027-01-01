import { PLATFORM_REGISTRY, type PlatformId } from '@bakacodes/shared';

const PLATFORM_ACCENTS: Record<PlatformId, string> = {
  codeforces: 'border-sky-500/30 bg-sky-500/10 text-sky-300',
  leetcode: 'border-amber-500/30 bg-amber-500/10 text-amber-300',
  atcoder: 'border-zinc-400/30 bg-zinc-400/10 text-zinc-200',
  codechef: 'border-orange-500/30 bg-orange-500/10 text-orange-300',
  geeksforgeeks: 'border-emerald-500/30 bg-emerald-500/10 text-emerald-300',
  hackerrank: 'border-green-500/30 bg-green-500/10 text-green-300',
};

export function PlatformTag({
  platformId,
  compact = false,
}: {
  platformId: PlatformId;
  compact?: boolean;
}) {
  const def = PLATFORM_REGISTRY[platformId];
  return (
    <span
      className={`inline-flex items-center rounded border px-2 py-0.5 font-mono text-[11px] font-medium ${PLATFORM_ACCENTS[platformId]}`}
    >
      {compact ? def.shortName : def.name}
    </span>
  );
}
