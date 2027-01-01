import { PLATFORM_REGISTRY, type PlatformId } from '@bakacodes/shared';

export const PLATFORM_DOT_COLORS: Record<PlatformId, string> = {
  leetcode: '#D97706',
  codeforces: '#2563EB',
  codechef: '#92400E',
  atcoder: '#141517',
  geeksforgeeks: '#16803C',
  hackerrank: '#059669',
};

export const PLATFORM_CARD_TINTS: Record<PlatformId, string> = {
  leetcode: 'bg-[#F3D96B]/45 border-[#D97706]/30',
  codeforces: 'bg-[#B9CBEF]/50 border-[#2563EB]/30',
  codechef: 'bg-[#F4D5B8]/55 border-[#92400E]/25',
  atcoder: 'bg-[#EDE9E0]/90 border-[#141517]/20',
  geeksforgeeks: 'bg-[#AFC072]/40 border-[#16803C]/25',
  hackerrank: 'bg-[#A7E3C6]/45 border-[#059669]/25',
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
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="2.1"
          strokeLinecap="round"
          strokeLinejoin="round"
          className={className}
          aria-hidden="true"
        >
          <path d="M13.5 4.5 7 11l6.5 6.5" />
          <path d="M17.5 14.5a4.5 4.5 0 0 1-7.2 1.8l-2.3-2.3" />
          <path d="M12.5 12h7" />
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
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="1.9"
          strokeLinecap="round"
          strokeLinejoin="round"
          className={className}
          aria-hidden="true"
        >
          <path d="M7 15v3.5h10V15" />
          <path d="M6.5 15a4 4 0 0 1-.8-7.7A4.5 4.5 0 0 1 12 4.5a4.5 4.5 0 0 1 6.3 2.8A4 4 0 0 1 17.5 15H6.5Z" />
        </svg>
      );
    case 'geeksforgeeks':
      return (
        <svg
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="2"
          strokeLinecap="round"
          strokeLinejoin="round"
          className={className}
          aria-hidden="true"
        >
          <path d="M10.5 9.5a3.5 3.5 0 1 0 0 5h1v-2.5H9" />
          <path d="M13.5 9.5a3.5 3.5 0 1 1 0 5h-1v-2.5H15" />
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
