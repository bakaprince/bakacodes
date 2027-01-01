import { PLATFORM_REGISTRY, type PlatformId } from '@bakacodes/shared';

export const PLATFORM_DOT_COLORS: Record<PlatformId, string> = {
  leetcode: '#D97706',
  codeforces: '#2563EB',
  codechef: '#92400E',
  atcoder: '#141517',
  geeksforgeeks: '#16803C',
  hackerrank: '#059669',
};

export function PlatformGlyph({
  platformId,
  className = 'h-4 w-4',
}: {
  platformId: PlatformId;
  className?: string;
}) {
  switch (platformId) {
    case 'codeforces':
      return (
        <svg viewBox="0 0 16 16" fill="currentColor" className={className} aria-hidden="true">
          <rect x="2" y="6" width="3" height="8" rx="0.75" />
          <rect x="6.5" y="2" width="3" height="12" rx="0.75" />
          <rect x="11" y="8" width="3" height="6" rx="0.75" />
        </svg>
      );
    case 'leetcode':
      return (
        <svg
          viewBox="0 0 16 16"
          fill="none"
          stroke="currentColor"
          strokeWidth="1.6"
          strokeLinecap="round"
          strokeLinejoin="round"
          className={className}
          aria-hidden="true"
        >
          <path d="M9.5 3L4.5 8l5 5" />
          <path d="M7.5 8h6" />
        </svg>
      );
    case 'atcoder':
      return (
        <svg
          viewBox="0 0 16 16"
          fill="none"
          stroke="currentColor"
          strokeWidth="1.6"
          strokeLinecap="round"
          strokeLinejoin="round"
          className={className}
          aria-hidden="true"
        >
          <path d="M3 13L8 3l5 10" />
          <path d="M5.2 9.5h5.6" />
        </svg>
      );
    case 'codechef':
      return (
        <svg
          viewBox="0 0 16 16"
          fill="none"
          stroke="currentColor"
          strokeWidth="1.5"
          strokeLinecap="round"
          className={className}
          aria-hidden="true"
        >
          <circle cx="8" cy="8" r="5" />
          <path d="M6 7.5c.5-1 3.5-1 4 0" />
        </svg>
      );
    case 'geeksforgeeks':
      return (
        <svg
          viewBox="0 0 16 16"
          fill="none"
          stroke="currentColor"
          strokeWidth="1.5"
          strokeLinecap="round"
          className={className}
          aria-hidden="true"
        >
          <path d="M6.5 5.5a2.5 2.5 0 100 5h1v-2H6" />
          <path d="M9.5 5.5a2.5 2.5 0 110 5H8.5v-2H10" />
        </svg>
      );
    case 'hackerrank':
      return (
        <svg
          viewBox="0 0 16 16"
          fill="none"
          stroke="currentColor"
          strokeWidth="1.5"
          strokeLinecap="round"
          strokeLinejoin="round"
          className={className}
          aria-hidden="true"
        >
          <path d="M8 2l5 3v6l-5 3-5-3V5l5-3z" />
          <path d="M6.2 5.5v5M9.8 5.5v5M6.2 8h3.6" />
        </svg>
      );
  }
}

export function PlatformDotLabel({
  platformId,
  compact = false,
}: {
  platformId: PlatformId;
  compact?: boolean;
}) {
  const def = PLATFORM_REGISTRY[platformId];
  return (
    <span className="inline-flex items-center gap-1.5 font-mono text-[11px] font-medium text-[#141517]">
      <span
        className="h-2 w-2 rounded-full shrink-0"
        style={{ backgroundColor: PLATFORM_DOT_COLORS[platformId] }}
        aria-hidden="true"
      />
      <span>{compact ? def.shortName : def.name}</span>
    </span>
  );
}
