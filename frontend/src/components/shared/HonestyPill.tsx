import { AlertTriangle, Check, Clock, Link2, RefreshCw, Slash } from 'lucide-react';
import type { DataFreshness } from '@bakacodes/shared';

interface HonestyPillProps {
  status: DataFreshness | 'syncing' | 'error' | 'unsupported' | 'linked';
  label?: string;
  tooltip?: string;
}

export function HonestyPill({ status, label, tooltip }: HonestyPillProps) {
  if (status === 'linked') {
    return (
      <span
        title={tooltip ?? 'Saved as a linked profile URL; live API stats unavailable.'}
        className="inline-flex h-[22px] items-center gap-1 rounded-full border border-[#DDD7CB] bg-[#EDE9E0] px-2.5 font-mono text-[11px] font-medium text-[#4E5056]"
      >
        <Link2 className="h-2.5 w-2.5" aria-hidden="true" />
        <span>{label ?? 'Linked Only'}</span>
      </span>
    );
  }
  if (status === 'unsupported') {
    return (
      <span
        title={tooltip ?? 'This metric or capability is not exposed by the platform public API.'}
        className="bg-hatched-unsupported inline-flex h-[22px] items-center gap-1 rounded-full border border-[#DDD7CB] px-2.5 font-mono text-[11px] font-medium text-[#5C5E63]"
      >
        <Slash className="h-2.5 w-2.5" aria-hidden="true" />
        <span>{label ?? 'Unsupported'}</span>
      </span>
    );
  }

  if (status === 'syncing') {
    return (
      <span className="inline-flex h-[22px] items-center gap-1.5 rounded-full border border-[#93B4E8] bg-[#B9CBEF]/50 px-2.5 font-mono text-[11px] font-medium text-[#141517]">
        <RefreshCw className="h-2.5 w-2.5 animate-spin" aria-hidden="true" />
        <span>{label ?? 'Syncing…'}</span>
      </span>
    );
  }

  if (status === 'error' || status === 'unavailable') {
    return (
      <span
        title={tooltip}
        className="inline-flex h-[22px] items-center gap-1 rounded-full border border-[#DC2626]/30 bg-[#FEE2E2] px-2.5 font-mono text-[11px] font-medium text-[#B91C1C]"
      >
        <AlertTriangle className="h-2.5 w-2.5" aria-hidden="true" />
        <span>{label ?? (status === 'error' ? 'Failed' : 'Unavailable')}</span>
      </span>
    );
  }

  if (status === 'stale' || status === 'historical') {
    return (
      <span
        title={tooltip}
        className="inline-flex h-[22px] items-center gap-1 rounded-full border border-[#D97706]/30 bg-[#F3D96B]/45 px-2.5 font-mono text-[11px] font-medium text-[#78350F]"
      >
        <Clock className="h-2.5 w-2.5" aria-hidden="true" />
        <span>{label ?? (status === 'stale' ? 'Stale' : 'Historical')}</span>
      </span>
    );
  }

  if (status === 'cached') {
    return (
      <span
        title={tooltip}
        className="inline-flex h-[22px] items-center gap-1 rounded-full border border-[#93B4E8] bg-[#B9CBEF]/45 px-2.5 font-mono text-[11px] font-medium text-[#1E3A8A]"
      >
        <Clock className="h-2.5 w-2.5" aria-hidden="true" />
        <span>{label ?? 'Cached'}</span>
      </span>
    );
  }

  return (
    <span
      title={tooltip}
      className="inline-flex h-[22px] items-center gap-1 rounded-full border border-[#849B45]/40 bg-[#AFC072]/40 px-2.5 font-mono text-[11px] font-medium text-[#141517]"
    >
      <Check className="h-2.5 w-2.5" aria-hidden="true" />
      <span>{label ?? 'Synced'}</span>
    </span>
  );
}
