import { useState, type FormEvent } from 'react';
import {
  AlertTriangle,
  Check,
  ExternalLink,
  Lock,
  Minus,
  Plus,
  RefreshCw,
  Trash2,
} from 'lucide-react';
import type {
  ConnectedProfile,
  PlatformDefinition,
  PlatformId,
} from '@bakacodes/shared';
import type { WriteAccessMode } from '../../services/api.js';
import { PlatformDotLabel, PlatformGlyph } from '../../components/icons/platforms/PlatformIcon.js';
import { IndexedHeader } from '../../components/shared/IndexedHeader.js';
import { HonestyPill } from '../../components/shared/HonestyPill.js';

interface ProfilesViewProps {
  platforms: PlatformDefinition[];
  profiles: ConnectedProfile[];
  writeAccessMode: WriteAccessMode;
  onSetWriteToken: (token: string | null) => void;
  onConnect: (platformId: PlatformId, username: string) => Promise<void>;
  onSync: (id: string) => Promise<void>;
  onDelete: (id: string) => Promise<void>;
}

export function ProfilesView({
  platforms,
  profiles,
  writeAccessMode,
  onSetWriteToken,
  onConnect,
  onSync,
  onDelete,
}: ProfilesViewProps) {
  const supportedPlatforms = platforms.filter((p) => p.supported);
  const [selectedPlatform, setSelectedPlatform] = useState<PlatformId>('codeforces');
  const [username, setUsername] = useState('');
  const [tokenInput, setTokenInput] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [formError, setFormError] = useState<string | null>(null);
  const [formSuccess, setFormSuccess] = useState<string | null>(null);
  const [syncingId, setSyncingId] = useState<string | null>(null);
  const [confirmDeleteId, setConfirmDeleteId] = useState<string | null>(null);
  const [deletingId, setDeletingId] = useState<string | null>(null);
  const [actionError, setActionError] = useState<string | null>(null);

  const writesRestricted = writeAccessMode === 'restricted';

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setFormError(null);
    setFormSuccess(null);

    const trimmed = username.trim();
    if (!trimmed) {
      setFormError('Enter a public username or handle.');
      return;
    }

    setIsSubmitting(true);
    try {
      await onConnect(selectedPlatform, trimmed);
      setUsername('');
      setFormSuccess(`Validated and connected @${trimmed} on ${selectedPlatform}.`);
    } catch (err) {
      setFormError(err instanceof Error ? err.message : 'Failed to connect profile.');
    } finally {
      setIsSubmitting(false);
    }
  };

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
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h2 className="text-[16px] font-semibold text-[#141517]">
              Connect Coding Profile
            </h2>
            <p className="mt-0.5 text-[13px] text-[#5C5E63]">
              Public handles only — BakaCodes never requests platform passwords.
            </p>
          </div>
          <div className="font-mono text-[11px] text-[#75777E]">
            {profiles.length} Connected · {syncedCount} Healthy · {errorCount} Error
          </div>
        </div>

        {writesRestricted && (
          <div
            role="status"
            className="flex items-start gap-2.5 rounded-[12px] border border-[#D9A726]/40 bg-[#F3D96B]/45 px-3.5 py-2.5 text-[12px] text-[#141517]"
          >
            <Lock className="h-4 w-4 shrink-0 mt-0.5" aria-hidden="true" />
            <span>
              Public profile mutations (connect, sync, disconnect) are restricted on this
              production preview until user authentication is enabled.
            </span>
          </div>
        )}

        {writeAccessMode === 'token' && (
          <div className="rounded-[12px] border border-[#DDD7CB] bg-[#F4F1EA] p-3">
            <label htmlFor="write-token-input" className="block font-mono text-[11px] text-[#4E5056] mb-1.5">
              OWNER WRITE TOKEN (SESSION MEMORY ONLY)
            </label>
            <input
              id="write-token-input"
              type="password"
              value={tokenInput}
              onChange={(e) => {
                setTokenInput(e.target.value);
                onSetWriteToken(e.target.value);
              }}
              placeholder="Enter write access token to unlock mutations"
              className="w-full sm:w-80 rounded-[10px] border border-[#DDD7CB] bg-[#FAF8F3] px-3 py-1.5 text-[13px] text-[#141517] placeholder:text-[#75777E]"
            />
          </div>
        )}

        <form onSubmit={handleSubmit} className="flex flex-col sm:flex-row gap-3">
          <div className="sm:w-48">
            <label htmlFor="platform-select" className="sr-only">
              Platform
            </label>
            <select
              id="platform-select"
              value={selectedPlatform}
              disabled={writesRestricted}
              onChange={(e) => setSelectedPlatform(e.target.value as PlatformId)}
              className="w-full h-[38px] rounded-full border border-[#DDD7CB] bg-[#F4F1EA] px-4 text-[13px] text-[#141517] disabled:opacity-50"
            >
              {supportedPlatforms.map((p) => (
                <option key={p.id} value={p.id}>
                  {p.name}
                </option>
              ))}
            </select>
          </div>

          <div className="flex-1">
            <label htmlFor="handle-input" className="sr-only">
              Username or handle
            </label>
            <input
              id="handle-input"
              type="text"
              value={username}
              disabled={writesRestricted}
              onChange={(e) => setUsername(e.target.value)}
              placeholder={
                selectedPlatform === 'codeforces'
                  ? 'e.g. tourist'
                  : selectedPlatform === 'leetcode'
                    ? 'e.g. neetcode'
                    : 'e.g. chokudai'
              }
              className="w-full h-[38px] rounded-full border border-[#DDD7CB] bg-[#F4F1EA] px-4 font-mono text-[13px] text-[#141517] placeholder:text-[#75777E] disabled:opacity-50"
            />
          </div>

          <button
            type="submit"
            disabled={isSubmitting || writesRestricted}
            className="inline-flex h-[38px] items-center justify-center gap-2 rounded-full bg-[#141517] px-5 text-[13px] font-medium text-[#FAF8F3] hover:bg-[#242629] disabled:opacity-45 transition-colors"
          >
            <Plus className="h-4 w-4" strokeWidth={2} aria-hidden="true" />
            <span>{isSubmitting ? 'Validating…' : 'Connect Profile'}</span>
          </button>
        </form>

        {formError && (
          <div
            role="alert"
            className="flex items-center gap-2 rounded-[10px] border border-[#DC2626]/30 bg-[#FEE2E2] px-3 py-2 text-[12px] text-[#B91C1C]"
          >
            <AlertTriangle className="h-4 w-4 shrink-0" aria-hidden="true" />
            <span>{formError}</span>
          </div>
        )}

        {formSuccess && (
          <div
            role="status"
            className="flex items-center gap-2 rounded-[10px] border border-[#849B45]/40 bg-[#AFC072]/35 px-3 py-2 text-[12px] text-[#141517]"
          >
            <Check className="h-4 w-4 shrink-0" aria-hidden="true" />
            <span>{formSuccess}</span>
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
            {profiles.map((profile) => {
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
                    <button
                      type="button"
                      onClick={() => handleSync(profile.id)}
                      disabled={syncingId === profile.id || writesRestricted}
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

                    {confirmDeleteId === profile.id ? (
                      <div className="flex items-center gap-1.5">
                        <button
                          type="button"
                          onClick={() => handleDelete(profile.id)}
                          disabled={deletingId === profile.id || writesRestricted}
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
                        disabled={writesRestricted}
                        onClick={() => setConfirmDeleteId(profile.id)}
                        className="inline-flex items-center gap-1 text-[12px] text-[#75777E] hover:text-[#DC2626] disabled:opacity-45"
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
