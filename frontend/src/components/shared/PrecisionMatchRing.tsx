interface PrecisionMatchRingProps {
  score: number;
}

export function PrecisionMatchRing({ score }: PrecisionMatchRingProps) {
  const clamped = Math.max(0, Math.min(100, Math.round(score)));
  const radius = 16;
  const circumference = 2 * Math.PI * radius;
  const offset = circumference - (clamped / 100) * circumference;

  const strokeColor = clamped >= 70 ? '#141517' : '#75777E';

  return (
    <div
      className="relative inline-flex h-[44px] w-[44px] items-center justify-center shrink-0"
      aria-label={`${clamped}% conceptual match`}
    >
      <svg viewBox="0 0 44 44" className="h-[44px] w-[44px] -rotate-90">
        <circle
          cx="22"
          cy="22"
          r="20.5"
          fill="none"
          stroke="#DDD7CB"
          strokeWidth="1"
          strokeDasharray="1 2.58"
        />
        <circle
          cx="22"
          cy="22"
          r={radius}
          fill="none"
          stroke="#EDE9E0"
          strokeWidth="2.5"
        />
        <circle
          cx="22"
          cy="22"
          r={radius}
          fill="none"
          stroke={strokeColor}
          strokeWidth="2.5"
          strokeDasharray={circumference}
          strokeDashoffset={offset}
          strokeLinecap="round"
        />
      </svg>
      <span
        className="absolute font-mono text-[11px] font-semibold tabular-nums"
        style={{ color: strokeColor }}
      >
        {clamped}
      </span>
    </div>
  );
}
