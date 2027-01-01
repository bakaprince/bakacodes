import { useState } from 'react';
import {
  AlertTriangle,
  Check,
  Download,
  ExternalLink,
  Minus,
  Puzzle,
  RefreshCw,
  Trash2,
} from 'lucide-react';
import type {
  ConnectedProfile,
  PlatformDefinition,
  PlatformId,
} from '@bakacodes/shared';
import { PlatformDotLabel, PlatformGlyph } from '../../components/icons/platforms/PlatformIcon.js';
import { IndexedHeader } from '../../components/shared/IndexedHeader.js';
import { HonestyPill } from '../../components/shared/HonestyPill.js';

interface ProfilesViewProps {
  platforms: PlatformDefinition[];
  profiles: ConnectedProfile[];
  onConnect?: (platformId: PlatformId, username: string) => Promise<void>;
  onSync: (id: string) => Promise<void>;
  onDelete: (id: string) => Promise<void>;
}

function resolveExtensionStoreTarget(): {
  browserLabel: string;
  storeUrl: string | null;
} {
  const ua = typeof navigator !== 'undefined' ? navigator.userAgent : '';
  const firefoxUrl = import.meta.env.VITE_EXTENSION_FIREFOX_URL as string | undefined;
  const edgeUrl = import.meta.env.VITE_EXTENSION_EDGE_URL as string | undefined;
  const operaUrl = import.meta.env.VITE_EXTENSION_OPERA_URL as string | undefined;
  const chromeUrl = import.meta.env.VITE_EXTENSION_CHROME_URL as string | undefined;

  if (/Firefox\//i.test(ua)) {
    return { browserLabel: 'Firefox', storeUrl: firefoxUrl?.trim() || null };
  }
  if (/Edg\//i.test(ua)) {
    return { browserLabel: 'Microsoft Edge', storeUrl: edgeUrl?.trim() || null };
  }
  if (/OPR\//i.test(ua) || /Opera/i.test(ua)) {
    return { browserLabel: 'Opera', storeUrl: operaUrl?.trim() || chromeUrl?.trim() || null };
  }
  return { browserLabel: 'Chrome', storeUrl: chromeUrl?.trim() || edgeUrl?.trim() || null };
}

export function ProfilesView({
  platforms,
  profiles,
  onSync,
  onDelete,
}: ProfilesViewProps) {
  const [showExtensionInfo, setShowExtensionInfo] = useState(false);
  const extensionTarget = resolveExtensionStoreTarget();
  const [syncingId, setSyncingId] = useState<string | null>(null);
  const [confirmDeleteId, setConfirmDeleteId] = useState<string | null>(null);
  const [deletingId, setDeletingId] = useState<string | null>(null);
  const [actionError, setActionError] = useState<string | null>(null);

  const handleSync = async (id: string) => {
    setActionError(null);
    setSyncingId(id);
    try {
      await onSync(id);
    } catch (err) {
      setActionError(err instanceof Error ? err.message : 'Failed to sync profile.');
    } finally {
      setSyncingId(null);
    }
  };

  const handleDelete = async (id: string) => {
    setActionError(null);
    setDeletingId(id);
    try {
      await onDelete(id);
      setConfirmDeleteId(null);
    } catch (err) {
      setActionError(err instanceof Error ? err.message : 'Failed to remove profile.');
    } finally {
      setDeletingId(null);
    }
  };

  const syncedCount = profiles.filter((p) => p.connectionStatus === 'connected').length;
  const errorCount = profiles.filter((p) => p.connectionStatus === 'error').length;

  return (
    <div className="space-y-6">
      <section className="rounded-[20px] border border-[#DDD7CB] bg-[#FAF8F3] p-5 space-y-4">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div className="flex items-start gap-3.5">
            <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-[14px] bg-[#141517] text-[#F3D96B]">
              <Puzzle className="h-5 w-5" aria-hidden="true" />
            </div>
            <div>
              <div className="flex flex-wrap items-center gap-2">
                <h2 className="text-[16px] font-semibold text-[#141517]">
                  Download our extension to seamlessly sync across all profiles
                </h2>
                <span className="rounded-full bg-[#F3D96B] px-2.5 py-0.5 font-mono text-[10px] font-semibold text-[#141517]">
                  FREE · FIREFOX &amp; EDGE
                </span>
              </div>
              <p className="mt-1 text-[13px] text-[#5C5E63]">
                Sync your full LeetCode progress plus CodeChef, GeeksforGeeks, and
                HackerRank stats directly from your browser — zero passwords required.
              </p>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2.5 shrink-0">
            <div className="font-mono text-[11px] text-[#75777E] mr-1">
              {profiles.length} Connected · {syncedCount} Healthy · {errorCount} Error
            </div>
            <button
              type="button"
              onClick={() => {
                if (extensionTarget.storeUrl) {
                  window.open(extensionTarget.storeUrl, '_blank', 'noopener,noreferrer');
                } else {
                  setShowExtensionInfo((v) => !v);
                }
              }}
              className="inline-flex h-[38px] items-center gap-2 rounded-full bg-[#141517] px-5 text-[13px] font-medium text-[#FAF8F3] hover:bg-[#242629] transition-colors cursor-pointer"
            >
              <Download className="h-4 w-4" aria-hidden="true" />
              <span>
                {extensionTarget.storeUrl
                  ? `Get for ${extensionTarget.browserLabel}`
                  : showExtensionInfo
                    ? 'Hide Setup'
                    : 'Get Extension'}
              </span>
            </button>
          </div>
        </div>

        {showExtensionInfo && (
          <div className="animate-wipe-in rounded-[16px] border border-[#E5E0D5] bg-[#F4F1EA] p-4 grid grid-cols-1 md:grid-cols-2 gap-4 text-[12px] text-[#4E5056]">
            <div className="space-y-1.5">
              <p className="font-semibold text-[#141517]">
                Firefox &amp; Microsoft Edge (Manifest V3)
              </p>
              <p>
                Built for 1-click install via Firefox Add-ons &amp; Microsoft Edge
                Add-ons (free, \$0). Locally, you can load the{' '}
                <code className="rounded bg-[#EDE9E0] px-1.5 py-0.5 font-mono text-[11px] text-[#141517]">
                  extension/
                </code>{' '}
                folder in <code className="font-mono text-[11px]">about:debugging</code>{' '}
                or <code className="font-mono text-[11px]">edge://extensions</code>.
              </p>
            </div>
            <div className="space-y-1.5">
              <p className="font-semibold text-[#141517]">
                How it works
              </p>
              <p>
                1. Click <strong>Link from Open BakaCodes Tab</strong> in the extension popup.
                <br />
                2. Open your LeetCode Progress, CodeChef, GFG, or HackerRank profile and click{' '}
                <strong>Sync Current Page</strong>.
              </p>
            </div>
          </div>
        )}
      </section>

      {actionError && (
        <div
          role="alert"
          className="flex items-center gap-2 rounded-[10px] border border-[#DC2626]/30 bg-[#FEE2E2] px-4 py-2.5 text-[12px] text-[#B91C1C]"
        >
          <AlertTriangle className="h-4 w-4 shrink-0" aria-hidden="true" />
          <span>{actionError}</span>
        </div>
      )}

      <section className="space-y-3">
        <IndexedHeader index="01" title={`Connected Profiles (${profiles.length})`} />

        {profiles.length === 0 ? (
          <div className="rounded-[20px] border border-dashed border-[#C5BEB0] bg-[#FAF8F3] p-6 text-[13px] text-[#5C5E63]">
            No coding profiles connected yet.
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {[...profiles]
              .sort((a, b) => {
                const aSupported = platforms.find((pl) => pl.id === a.platformId)?.supported ? 1 : 0;
                const bSupported = platforms.find((pl) => pl.id === b.platformId)?.supported ? 1 : 0;
                if (bSupported !== aSupported) return bSupported - aSupported;
                const solvedDiff =
                  (b.statistics?.solvedCount ?? -1) - (a.statistics?.solvedCount ?? -1);
                if (solvedDiff !== 0) return solvedDiff;
                return (b.statistics?.rating ?? -1) - (a.statistics?.rating ?? -1);
              })
              .map((profile) => {
              const def = platforms.find((pl) => pl.id === profile.platformId);
              const caps = def?.capabilities;

              const capItems = caps
                ? [
                    { label: 'Solved Count', ok: caps.solvedCount },
                    { label: 'Contest Rating', ok: caps.rating },
                    { label: 'Rating History', ok: caps.ratingHistory },
                    { label: 'Recent Activity', ok: caps.recentActivity },
                    { label: 'Submissions', ok: caps.submissions },
                    { label: 'Contests', ok: caps.contests },
                  ]
                : [];

              return (
                <article
                  key={profile.id}
                  className="rounded-[20px] border border-[#DDD7CB] bg-[#FAF8F3] p-5 flex flex-col justify-between gap-4"
                >
                  <div className="space-y-3">
                    <div className="flex items-center justify-between gap-2">
                      <div className="flex items-center gap-2">
                        <PlatformGlyph
                          platformId={profile.platformId}
                          className="h-4 w-4 text-[#4E5056]"
                        />
                        <PlatformDotLabel platformId={profile.platformId} />
                      </div>
                      <HonestyPill
                        status={
                          syncingId === profile.id
                            ? 'syncing'
                            : profile.connectionStatus === 'linked'
                              ? 'linked'
                              : profile.connectionStatus === 'error'
                                ? 'error'
                                : profile.statistics?.freshness ?? 'unavailable'
                        }
                      />
                    </div>

                    <div className="flex items-center justify-between gap-2">
                      <a
                        href={profile.profileUrl}
                        target="_blank"
                        rel="noreferrer"
                        className="inline-flex items-center gap-1.5 font-mono text-[14px] font-semibold text-[#141517] hover:underline"
                      >
                        @{profile.username}
                        <ExternalLink className="h-3.5 w-3.5 text-[#75777E]" aria-hidden="true" />
                      </a>
                      <span className="font-mono text-[11px] text-[#75777E]">
                        {profile.lastSyncedAt
                          ? `Synced ${new Date(profile.lastSyncedAt).toLocaleDateString('en-US', {
                              month: 'short',
                              day: 'numeric',
                            })}`
                          : 'Never synced'}
                      </span>
                    </div>

                    <div className="grid grid-cols-2 gap-2 rounded-[12px] bg-[#EDE9E0] p-3">
                      <div>
                        <span className="font-mono text-[10px] uppercase text-[#5C5E63]">
                          Solved
                        </span>
                        <p className="font-mono text-[16px] font-semibold tabular-nums text-[#141517]">
                          {profile.statistics?.solvedCount ?? '—'}
                        </p>
                      </div>
                      <div>
                        <span className="font-mono text-[10px] uppercase text-[#5C5E63]">
                          Rating
                        </span>
                        <p className="font-mono text-[16px] font-semibold tabular-nums text-[#141517]">
                          {profile.statistics?.rating ?? '—'}
                        </p>
                      </div>
                    </div>

                    {capItems.length > 0 && (
                      <div className="grid grid-cols-2 gap-1.5 pt-1">
                        {capItems.map((c) => (
                          <div
                            key={c.label}
                            className={`flex items-center gap-1.5 rounded-[6px] px-2 py-1 text-[11px] ${
                              c.ok
                                ? 'text-[#4E5056]'
                                : 'bg-hatched-unsupported text-[#75777E]'
                            }`}
                          >
                            {c.ok ? (
                              <Check className="h-3 w-3 text-[#16803C] shrink-0" aria-hidden="true" />
                            ) : (
                              <Minus className="h-3 w-3 text-[#75777E] shrink-0" aria-hidden="true" />
                            )}
                            <span className="truncate">{c.label}</span>
                          </div>
                        ))}
                      </div>
                    )}

                    {profile.lastError && (
                      <div className="rounded-[10px] border border-[#DC2626]/30 bg-[#FEE2E2] px-3 py-2 text-[12px] text-[#B91C1C]">
                        {profile.lastError}
                      </div>
                    )}
                  </div>

                  <div className="flex items-center justify-between border-t border-[#E7E2D8] pt-3">
                    {profile.connectionStatus === 'linked' ? (
                      <span className="font-mono text-[11px] text-[#75777E]">
                        Link only · No API sync
                      </span>
                    ) : (
                      <button
                        type="button"
                        onClick={() => handleSync(profile.id)}
                        disabled={syncingId === profile.id}
                        className="inline-flex items-center gap-1.5 rounded-full bg-[#141517] px-3.5 py-1.5 text-[12px] font-medium text-[#FAF8F3] disabled:opacity-45"
                      >
                        <RefreshCw
                          className={`h-3.5 w-3.5 ${
                            syncingId === profile.id ? 'animate-spin' : ''
                          }`}
                          aria-hidden="true"
                        />
                        {syncingId === profile.id ? 'Syncing…' : 'Sync Now'}
                      </button>
                    )}

                    {confirmDeleteId === profile.id ? (
                      <div className="flex items-center gap-1.5">
                        <button
                          type="button"
                          onClick={() => handleDelete(profile.id)}
                          disabled={deletingId === profile.id}
                          className="rounded-full bg-[#DC2626] px-3 py-1.5 text-[12px] font-medium text-white"
                        >
                          Confirm
                        </button>
                        <button
                          type="button"
                          onClick={() => setConfirmDeleteId(null)}
                          className="rounded-full border border-[#DDD7CB] bg-[#FAF8F3] px-3 py-1.5 text-[12px] text-[#4E5056]"
                        >
                          Cancel
                        </button>
                      </div>
                    ) : (
                      <button
                        type="button"
                        onClick={() => setConfirmDeleteId(profile.id)}
                        className="inline-flex items-center gap-1 text-[12px] text-[#75777E] hover:text-[#DC2626]"
                      >
                        <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                        Disconnect
                      </button>
                    )}
                  </div>
                </article>
              );
            })}
          </div>
        )}
      </section>

      <section className="space-y-3">
        <IndexedHeader index="02" title="Platform Registry & Capabilities" />
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
          {platforms.map((p) => (
            <div
              key={p.id}
              className={`rounded-[16px] p-4 space-y-2 ${
                p.supported
                  ? 'border border-[#DDD7CB] bg-[#FAF8F3]'
                  : 'border border-dashed border-[#C5BEB0] bg-[#EDE9E0]/60'
              }`}
            >
              <div className="flex items-center justify-between">
                <PlatformDotLabel platformId={p.id} />
                {p.supported ? (
                  <HonestyPill status="live" label="Supported" />
                ) : (
                  <HonestyPill status="unsupported" label="Unsupported" />
                )}
              </div>
              <p className="text-[12px] text-[#4E5056]">{p.integrationMethod}</p>
              {p.limitationNote && (
                <p className="text-[11px] leading-[16px] text-[#75777E]">
                  {p.limitationNote}
                </p>
              )}
            </div>
          ))}
        </div>
      </section>
    </div>
  );
}
