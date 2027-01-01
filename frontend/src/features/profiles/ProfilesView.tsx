import { useState, type FormEvent } from 'react';
import {
  AlertCircle,
  CheckCircle2,
  ExternalLink,
  Lock,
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
import { FreshnessBadge } from '../../components/shared/StatusBadge.js';
import { PlatformTag } from '../../components/shared/PlatformTag.js';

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
      setFormError('Please enter a public username or handle.');
      return;
    }

    setIsSubmitting(true);
    try {
      await onConnect(selectedPlatform, trimmed);
      setUsername('');
      setFormSuccess(`Connected ${trimmed} on ${selectedPlatform}.`);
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

  return (
    <div className="space-y-6">
      {/* Connect Profile Form */}
      <section className="rounded-md border border-[#252B32] bg-[#13171C] p-5">
        <h2 className="text-sm font-semibold text-[#F4F5F6]">Connect Coding Profile</h2>
        <p className="mt-1 text-xs text-[#929AA5]">
          Enter your public handle. BakaCodes validates your profile live against the
          platform API and never requests passwords.
        </p>

        {writesRestricted && (
          <div
            role="status"
            className="mt-3 flex items-start gap-2 rounded border border-amber-500/30 bg-amber-500/10 px-3 py-2.5 text-xs text-amber-200"
          >
            <Lock className="h-4 w-4 shrink-0 mt-0.5" aria-hidden="true" />
            <span>
              Public write operations (connect, sync, remove) are restricted on this
              deployment until user authentication is enabled.
            </span>
          </div>
        )}

        {writeAccessMode === 'token' && (
          <div className="mt-3">
            <label htmlFor="write-token-input" className="block text-xs text-[#929AA5] mb-1">
              Owner Write Access Token (stored in memory for this tab only)
            </label>
            <input
              id="write-token-input"
              type="password"
              value={tokenInput}
              onChange={(e) => {
                setTokenInput(e.target.value);
                onSetWriteToken(e.target.value);
              }}
              placeholder="Enter write access token to enable mutations"
              className="w-full sm:w-80 rounded-md border border-[#252B32] bg-[#0B0D10] px-3 py-1.5 text-xs text-[#F4F5F6] placeholder:text-[#929AA5]/60"
            />
          </div>
        )}

        <form onSubmit={handleSubmit} className="mt-4 flex flex-col sm:flex-row gap-3">
          <div className="sm:w-48">
            <label htmlFor="platform-select" className="sr-only">
              Platform
            </label>
            <select
              id="platform-select"
              value={selectedPlatform}
              disabled={writesRestricted}
              onChange={(e) => setSelectedPlatform(e.target.value as PlatformId)}
              className="w-full rounded-md border border-[#252B32] bg-[#0B0D10] px-3 py-2 text-sm text-[#F4F5F6] disabled:opacity-50"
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
              className="w-full rounded-md border border-[#252B32] bg-[#0B0D10] px-3 py-2 text-sm text-[#F4F5F6] placeholder:text-[#929AA5]/60 disabled:opacity-50"
            />
          </div>

          <button
            type="submit"
            disabled={isSubmitting || writesRestricted}
            className="inline-flex items-center justify-center gap-2 rounded-md bg-[#C4F36B] px-4 py-2 text-sm font-semibold text-[#0B0D10] hover:bg-[#b5e45c] disabled:opacity-50 transition-colors"
          >
            <Plus className="h-4 w-4" aria-hidden="true" />
            <span>{isSubmitting ? 'Validating...' : 'Connect Profile'}</span>
          </button>
        </form>

        {formError && (
          <div
            role="alert"
            className="mt-3 flex items-center gap-2 rounded border border-rose-500/30 bg-rose-500/10 px-3 py-2 text-xs text-rose-300"
          >
            <AlertCircle className="h-4 w-4 shrink-0" aria-hidden="true" />
            <span>{formError}</span>
          </div>
        )}

        {formSuccess && (
          <div
            role="status"
            className="mt-3 flex items-center gap-2 rounded border border-[#C4F36B]/30 bg-[#C4F36B]/10 px-3 py-2 text-xs text-[#C4F36B]"
          >
            <CheckCircle2 className="h-4 w-4 shrink-0" aria-hidden="true" />
            <span>{formSuccess}</span>
          </div>
        )}
      </section>

      {actionError && (
        <div
          role="alert"
          className="flex items-center gap-2 rounded border border-rose-500/30 bg-rose-500/10 px-4 py-2.5 text-xs text-rose-300"
        >
          <AlertCircle className="h-4 w-4 shrink-0" aria-hidden="true" />
          <span>{actionError}</span>
        </div>
      )}

      {/* Connected Profiles List */}
      <section className="rounded-md border border-[#252B32] bg-[#13171C]">
        <div className="border-b border-[#252B32] px-4 py-3 flex items-center justify-between">
          <h2 className="text-sm font-semibold text-[#F4F5F6]">
            Connected Profiles ({profiles.length})
          </h2>
        </div>

        {profiles.length === 0 ? (
          <div className="p-6 text-xs text-[#929AA5]">
            No profiles connected yet. Use the form above to validate and persist your first
            platform handle.
          </div>
        ) : (
          <ul className="divide-y divide-[#252B32]">
            {profiles.map((profile) => (
              <li
                key={profile.id}
                className="p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-4"
              >
                <div className="space-y-1.5 min-w-0">
                  <div className="flex items-center gap-2.5 flex-wrap">
                    <PlatformTag platformId={profile.platformId} />
                    <a
                      href={profile.profileUrl}
                      target="_blank"
                      rel="noreferrer"
                      className="inline-flex items-center gap-1 font-mono text-sm font-semibold text-[#F4F5F6] hover:text-[#C4F36B]"
                    >
                      {profile.username}
                      <ExternalLink className="h-3.5 w-3.5 text-[#929AA5]" aria-hidden="true" />
                    </a>
                    <FreshnessBadge
                      freshness={profile.statistics?.freshness ?? 'unavailable'}
                    />
                  </div>

                  <div className="flex flex-wrap gap-x-4 gap-y-1 text-xs text-[#929AA5]">
                    <span>
                      Solved:{' '}
                      <strong className="font-mono tabular-nums text-[#F4F5F6]">
                        {profile.statistics?.solvedCount ?? 'Unavailable'}
                      </strong>
                    </span>
                    <span>
                      Rating:{' '}
                      <strong className="font-mono tabular-nums text-[#F4F5F6]">
                        {profile.statistics?.rating ?? 'Unavailable'}
                      </strong>
                    </span>
                    <span>
                      Last synced:{' '}
                      <strong className="font-mono text-[#F4F5F6]">
                        {profile.lastSyncedAt
                          ? new Date(profile.lastSyncedAt).toLocaleString('en-US', {
                              month: 'short',
                              day: 'numeric',
                              hour: '2-digit',
                              minute: '2-digit',
                            })
                          : 'Never'}
                      </strong>
                    </span>
                  </div>

                  {profile.lastError && (
                    <p className="text-xs text-rose-300">Last sync error: {profile.lastError}</p>
                  )}
                </div>

                <div className="flex items-center gap-2 shrink-0">
                  <button
                    type="button"
                    onClick={() => handleSync(profile.id)}
                    disabled={syncingId === profile.id || writesRestricted}
                    className="inline-flex items-center gap-1.5 rounded border border-[#252B32] bg-[#1B2128] px-3 py-1.5 text-xs font-medium text-[#F4F5F6] hover:border-[#C4F36B]/40 disabled:opacity-50"
                  >
                    <RefreshCw
                      className={`h-3.5 w-3.5 text-[#C4F36B] ${
                        syncingId === profile.id ? 'animate-spin' : ''
                      }`}
                      aria-hidden="true"
                    />
                    {syncingId === profile.id ? 'Syncing...' : 'Sync'}
                  </button>

                  {confirmDeleteId === profile.id ? (
                    <div className="flex items-center gap-1.5">
                      <button
                        type="button"
                        onClick={() => handleDelete(profile.id)}
                        disabled={deletingId === profile.id || writesRestricted}
                        className="rounded border border-rose-500/40 bg-rose-500/20 px-2.5 py-1.5 text-xs font-medium text-rose-200 hover:bg-rose-500/30 disabled:opacity-50"
                      >
                        {deletingId === profile.id ? 'Removing...' : 'Confirm'}
                      </button>
                      <button
                        type="button"
                        onClick={() => setConfirmDeleteId(null)}
                        className="rounded border border-[#252B32] bg-[#0B0D10] px-2.5 py-1.5 text-xs text-[#929AA5] hover:text-[#F4F5F6]"
                      >
                        Cancel
                      </button>
                    </div>
                  ) : (
                    <button
                      type="button"
                      disabled={writesRestricted}
                      onClick={() => setConfirmDeleteId(profile.id)}
                      aria-label={`Remove ${profile.username}`}
                      className="inline-flex items-center gap-1 rounded border border-[#252B32] bg-[#0B0D10] px-2.5 py-1.5 text-xs text-[#929AA5] hover:border-rose-500/40 hover:text-rose-300 disabled:opacity-50"
                    >
                      <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                      Remove
                    </button>
                  )}
                </div>
              </li>
            ))}
          </ul>
        )}
      </section>

      {/* Platform Capability Matrix */}
      <section className="rounded-md border border-[#252B32] bg-[#13171C]">
        <div className="border-b border-[#252B32] px-4 py-3">
          <h2 className="text-sm font-semibold text-[#F4F5F6]">
            Platform Integration Registry & Capabilities
          </h2>
          <p className="mt-0.5 text-xs text-[#929AA5]">
            BakaCodes only enables integrations backed by permitted, zero-cost public APIs.
          </p>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="border-b border-[#252B32] text-[#929AA5]">
              <tr>
                <th className="px-4 py-2.5 font-medium">Platform</th>
                <th className="px-4 py-2.5 font-medium">Status</th>
                <th className="px-4 py-2.5 font-medium">Method</th>
                <th className="px-4 py-2.5 font-medium">Notes / Limitations</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#252B32]">
              {platforms.map((p) => (
                <tr key={p.id}>
                  <td className="px-4 py-3 font-medium text-[#F4F5F6]">
                    <PlatformTag platformId={p.id} />
                  </td>
                  <td className="px-4 py-3">
                    {p.supported ? (
                      <span className="rounded border border-[#C4F36B]/30 bg-[#C4F36B]/10 px-2 py-0.5 font-mono text-[10px] text-[#C4F36B]">
                        SUPPORTED
                      </span>
                    ) : (
                      <span className="rounded border border-[#252B32] bg-[#1B2128] px-2 py-0.5 font-mono text-[10px] text-[#929AA5]">
                        UNSUPPORTED
                      </span>
                    )}
                  </td>
                  <td className="px-4 py-3 text-[#929AA5]">{p.integrationMethod}</td>
                  <td className="px-4 py-3 text-[#929AA5]">{p.limitationNote ?? '—'}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>
    </div>
  );
}
