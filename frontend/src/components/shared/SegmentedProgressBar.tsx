interface SegmentedProgressBarProps {
  value: number;
  max: number;
  segments?: number;
  tone?: 'lime' | 'emerald' | 'amber' | 'blue';
  label?: string;
}

const TONE_FILL: Record<NonNullable<SegmentedProgressBarProps['tone']>, string> = {
  lime: 'bg-[#141517]',
  emerald: 'bg-[#141517]',
  amber: 'bg-[#141517]',
  blue: 'bg-[#141517]',
};

export function SegmentedProgressBar({
  value,
  max,
  segments = 10,
  tone = 'lime',
  label,
}: SegmentedProgressBarProps) {
  const ratio = max > 0 ? Math.min(1, Math.max(0, value / max)) : 0;
  const filledCount = Math.round(ratio * segments);

  return (
    <div
      className="inline-flex items-center gap-[3px]"
      role="progressbar"
      aria-valuenow={value}
      aria-valuemin={0}
      aria-valuemax={max}
      aria-label={label ?? `${value} of ${max}`}
      title={label ?? `${value} / ${max}`}
    >
      {Array.from({ length: segments }).map((_, i) => {
        const filled = i < filledCount;
        return (
          <span
            key={i}
            className={`h-[14px] w-[4px] rounded-[2px] transition-colors ${
              filled
                ? TONE_FILL[tone]
                : 'bg-[#FAF8F3]/60 border border-[#141517]/15'
            }`}
          />
        );
      })}
    </div>
  );
}
