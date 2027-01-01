import type { DataFreshness, DifficultyBand } from '@bakacodes/shared';

const FRESHNESS_STYLES: Record<DataFreshness, { label: string; cls: string }> = {
  live: {
    label: 'LIVE',
    cls: 'border-[#C4F36B]/30 bg-[#C4F36B]/10 text-[#C4F36B]',
  },
  cached: {
    label: 'CACHED',
    cls: 'border-sky-400/30 bg-sky-400/10 text-sky-300',
  },
  stale: {
    label: 'STALE',
    cls: 'border-amber-400/30 bg-amber-400/10 text-amber-300',
  },
  historical: {
    label: 'HISTORICAL',
    cls: 'border-zinc-500/40 bg-zinc-500/10 text-zinc-300',
  },
  unavailable: {
    label: 'UNAVAILABLE',
    cls: 'border-rose-400/30 bg-rose-400/10 text-rose-300',
  },
};

export function FreshnessBadge({ freshness }: { freshness: DataFreshness }) {
  const cfg = FRESHNESS_STYLES[freshness];
  return (
    <span
      className={`inline-flex items-center gap-1.5 rounded border px-1.5 py-0.5 font-mono text-[10px] font-medium tracking-wider ${cfg.cls}`}
    >
      <span
        className="h-1.5 w-1.5 rounded-full bg-current"
        aria-hidden="true"
      />
      {cfg.label}
    </span>
  );
}

const DIFFICULTY_STYLES: Record<DifficultyBand, string> = {
  easy: 'border-emerald-500/30 bg-emerald-500/10 text-emerald-300',
  medium: 'border-amber-500/30 bg-amber-500/10 text-amber-300',
  hard: 'border-rose-500/30 bg-rose-500/10 text-rose-300',
};

export function DifficultyBadge({ difficulty }: { difficulty: DifficultyBand }) {
  return (
    <span
      className={`inline-flex items-center rounded border px-2 py-0.5 font-mono text-[11px] font-medium uppercase tracking-wide ${DIFFICULTY_STYLES[difficulty]}`}
    >
      {difficulty}
    </span>
  );
}
