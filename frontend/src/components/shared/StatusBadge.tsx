import type { DifficultyBand } from '@bakacodes/shared';

const DIFFICULTY_STYLES: Record<DifficultyBand, { label: string; cls: string }> = {
  easy: {
    label: 'Easy',
    cls: 'border-[#849B45]/40 bg-[#AFC072]/45 text-[#141517]',
  },
  medium: {
    label: 'Med',
    cls: 'border-[#D9A726]/40 bg-[#F3D96B]/60 text-[#141517]',
  },
  hard: {
    label: 'Hard',
    cls: 'border-[#D47FB3]/40 bg-[#F5BCE0]/65 text-[#141517]',
  },
};

export function DifficultyBadge({
  difficulty,
  rating,
}: {
  difficulty: DifficultyBand;
  rating?: number | null;
}) {
  const cfg = DIFFICULTY_STYLES[difficulty];
  return (
    <span
      className={`inline-flex items-center gap-1.5 rounded-full border px-2.5 py-0.5 font-mono text-[11px] font-medium ${cfg.cls}`}
    >
      <span>{cfg.label}</span>
      {rating !== null && rating !== undefined && (
        <span className="opacity-80 tabular-nums">{rating}</span>
      )}
    </span>
  );
}
