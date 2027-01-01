import { useState, type FormEvent } from 'react';
import {
  AlertTriangle,
  ArrowDown,
  ArrowUp,
  Check,
  Eye,
  EyeOff,
  Plus,
  Trash2,
  X,
} from 'lucide-react';
import type {
  AuthUser,
  ConnectedProfile,
  DashboardSectionId,
  FocusMode,
  PlatformDefinition,
  PlatformId,
  UpdatePreferencesInput,
  UserPreferences,
} from '@bakacodes/shared';
import { IndexedHeader } from '../../components/shared/IndexedHeader.js';
import { PlatformGlyph } from '../../components/icons/platforms/PlatformIcon.js';

export type TableDensity = 'comfortable' | 'compact';

interface SettingsViewProps {
  user: AuthUser;
  preferences: UserPreferences;
  platforms: PlatformDefinition[];
  profiles: ConnectedProfile[];
  onUpdatePreferences: (patch: UpdatePreferencesInput) => Promise<void>;
  onUpdateProfile: (input: {
    firstName: string;
    lastName: string;
    username: string;
  }) => Promise<void>;
  onConnectPlatform: (
    platformId: PlatformId,
    username: string
  ) => Promise<ConnectedProfile>;
  onDeleteProfile: (id: string) => Promise<void>;
  onLogout: () => void;
  onDeleteAccount: () => Promise<void>;
}

type SettingsTab = 'goals' | 'density' | 'platforms' | 'account';

const SECTION_LABELS: Record<DashboardSectionId, string> = {
  bento: 'KPI Summary Grid',
  queue: 'Recommended Queue',
  calendar: 'Practice Days Calendar',
  timeline: 'Recent Timeline',
};

export function SettingsView({
  user,
  preferences,
  platforms,
  profiles,
  onUpdatePreferences,
  onUpdateProfile,
  onConnectPlatform,
  onDeleteProfile,
  onLogout,
  onDeleteAccount,
}: SettingsViewProps) {
  const [activeTab, setActiveTab] = useState<SettingsTab>('goals');
  const [saving, setSaving] = useState(false);
  const [savedNotice, setSavedNotice] = useState(false);

  // Platform management state
  const [addingPlatform, setAddingPlatform] = useState<PlatformId | null>(null);
  const [handleInput, setHandleInput] = useState('');
  const [platformBusyId, setPlatformBusyId] = useState<string | null>(null);
  const [platformError, setPlatformError] = useState<string | null>(null);

  // Profile identity editing state
  const [firstName, setFirstName] = useState(user.firstName ?? '');
  const [lastName, setLastName] = useState(user.lastName ?? '');
  const [username, setUsername] = useState(user.username ?? '');
  const [profileSaving, setProfileSaving] = useState(false);
  const [profileError, setProfileError] = useState<string | null>(null);
  const [profileSaved, setProfileSaved] = useState(false);

  // Account deletion state
  const [confirmDelete, setConfirmDelete] = useState(false);
  const [isDeleting, setIsDeleting] = useState(false);
  const [deleteError, setDeleteError] = useState<string | null>(null);

  const hiddenSet = new Set(preferences.hiddenSections);

  const savePatch = async (patch: UpdatePreferencesInput) => {
    setSaving(true);
    setSavedNotice(false);
    try {
      await onUpdatePreferences(patch);
      setSavedNotice(true);
      window.setTimeout(() => setSavedNotice(false), 900);
    } finally {
      setSaving(false);
    }
  };

  const toggleSectionVisibility = (id: DashboardSectionId) => {
    const next = hiddenSet.has(id)
      ? preferences.hiddenSections.filter((s) => s !== id)
      : [...preferences.hiddenSections, id];
    void savePatch({ hiddenSections: next });
  };

  const moveSection = (id: DashboardSectionId, direction: -1 | 1) => {
    const order = [...preferences.sectionOrder];
    const idx = order.indexOf(id);
    if (idx === -1) return;
    const target = idx + direction;
    if (target < 0 || target >= order.length) return;
    [order[idx], order[target]] = [order[target]!, order[idx]!];
    void savePatch({ sectionOrder: order });
  };

  const handleConnectSubmit = async (e: FormEvent, platformId: PlatformId) => {
    e.preventDefault();
    setPlatformError(null);
    const trimmed = handleInput.trim();
    if (!trimmed) {
      setPlatformError('Please enter a username or profile URL.');
      return;
    }

    setPlatformBusyId(platformId);
    try {
      await onConnectPlatform(platformId, trimmed);
      setAddingPlatform(null);
      setHandleInput('');
    } catch (err) {
      setPlatformError(
        err instanceof Error ? err.message : 'Could not connect this platform.'
      );
    } finally {
      setPlatformBusyId(null);
    }
  };

  const handleDisconnect = async (profileId: string) => {
    setPlatformError(null);
    setPlatformBusyId(profileId);
    try {
      await onDeleteProfile(profileId);
    } catch (err) {
      setPlatformError(
        err instanceof Error ? err.message : 'Could not remove this platform.'
      );
    } finally {
      setPlatformBusyId(null);
    }
  };

  const handleSaveProfile = async (e: FormEvent) => {
    e.preventDefault();
    setProfileError(null);
    setProfileSaved(false);
    setProfileSaving(true);
    try {
      await onUpdateProfile({
        firstName: firstName.trim(),
        lastName: lastName.trim(),
        username: username.trim(),
      });
      setProfileSaved(true);
    } catch (err) {
      setProfileError(
        err instanceof Error ? err.message : 'Could not update profile.'
      );
    } finally {
      setProfileSaving(false);
    }
  };

  const handleConfirmDelete = async () => {
    setDeleteError(null);
    setIsDeleting(true);
    try {
      await onDeleteAccount();
    } catch (err) {
      setDeleteError(
        err instanceof Error ? err.message : 'Could not delete your account.'
      );
      setIsDeleting(false);
    }
  };

  return (
    <div className="grid grid-cols-1 md:grid-cols-12 gap-5">
      <aside className="md:col-span-3 flex md:flex-col gap-1.5 overflow-x-auto pb-1 md:pb-0">
        {(
          [
            { id: 'goals', label: 'Practice Goals' },
            { id: 'density', label: 'Appearance & Layout' },
            { id: 'platforms', label: 'Platforms' },
            { id: 'account', label: 'Account' },
          ] as const
        ).map((tab) => (
          <button
            key={tab.id}
            type="button"
            onClick={() => setActiveTab(tab.id)}
            className={`shrink-0 md:w-full text-left rounded-full px-4 py-2 text-[13px] transition-colors cursor-pointer ${
              activeTab === tab.id
                ? 'bg-[#141517] text-[#FAF8F3] font-medium'
                : 'bg-[#FAF8F3] text-[#4E5056] border border-[#E7E2D8] hover:text-[#141517]'
            }`}
          >
            {tab.label}
          </button>
        ))}
      </aside>

      <section className="md:col-span-9 rounded-[20px] border border-[#DDD7CB] bg-[#FAF8F3] p-5 sm:p-6 space-y-5">
        {activeTab === 'goals' && (
          <>
            <IndexedHeader
              index="01"
              title="Practice Goals"
              rightMeta={
                saving ? (
                  <span className="font-mono text-[11px] text-[#75777E]">Saving…</span>
                ) : savedNotice ? (
                  <span className="animate-icon-blur inline-flex items-center gap-1 rounded-full bg-[#AFC072]/45 px-2.5 py-0.5 font-mono text-[11px] text-[#141517]">
                    <Check className="h-3 w-3" />
                    Saved
                  </span>
                ) : null
              }
            />
            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <label htmlFor="weekly-goal-range" className="text-[13px] text-[#141517] font-medium">
                  Weekly Accepted Problem Target
                </label>
                <span className="rounded-full bg-[#F3D96B] px-3 py-0.5 font-mono text-[13px] font-semibold tabular-nums text-[#141517]">
                  {preferences.weeklyGoal} / week
                </span>
              </div>
              <input
                id="weekly-goal-range"
                type="range"
                min={5}
                max={35}
                step={1}
                value={preferences.weeklyGoal}
                onChange={(e) => void savePatch({ weeklyGoal: Number(e.target.value) })}
                className="w-full accent-[#141517]"
              />

              <div className="pt-2 space-y-2">
                <label htmlFor="default-focus-select" className="block text-[13px] font-medium text-[#141517]">
                  Default Recommendation Focus
                </label>
                <select
                  id="default-focus-select"
                  value={preferences.focusMode}
                  onChange={(e) => void savePatch({ focusMode: e.target.value as FocusMode })}
                  className="h-[38px] rounded-full border border-[#DDD7CB] bg-[#F4F1EA] px-4 text-[13px] text-[#141517]"
                >
                  <option value="balanced">Balanced Queue</option>
                  <option value="weak_topic">Weak-Topic Repair</option>
                  <option value="next_technique">Technique Step-Up</option>
                  <option value="cross_platform_bridge">Cross-Platform Bridge</option>
                </select>
              </div>
            </div>
          </>
        )}

        {activeTab === 'density' && (
          <>
            <IndexedHeader index="02" title="Appearance & Layout" />
            <div className="space-y-5">
              <div className="space-y-2.5">
                <p className="text-[13px] font-medium text-[#141517]">
                  Problem List Row Density
                </p>
                <div className="flex gap-3">
                  {(['comfortable', 'compact'] as const).map((mode) => (
                    <button
                      key={mode}
                      type="button"
                      onClick={() => void savePatch({ tableDensity: mode })}
                      className={`rounded-full px-4 py-2 text-[13px] capitalize transition-colors cursor-pointer ${
                        preferences.tableDensity === mode
                          ? 'bg-[#141517] text-[#FAF8F3] font-medium'
                          : 'border border-[#DDD7CB] bg-[#F4F1EA] text-[#4E5056] hover:text-[#141517]'
                      }`}
                    >
                      {mode} ({mode === 'comfortable' ? '48px' : '40px'})
                    </button>
                  ))}
                </div>
              </div>

              <div className="space-y-2.5 pt-2 border-t border-[#E8E3D8]">
                <div className="flex items-center justify-between">
                  <p className="text-[13px] font-medium text-[#141517]">
                    Dashboard Sections
                  </p>
                  <span className="font-mono text-[11px] text-[#75777E]">
                    Toggle visibility & order
                  </span>
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                  {preferences.sectionOrder.map((secId, idx) => {
                    const hidden = hiddenSet.has(secId);
                    return (
                      <div
                        key={secId}
                        className="flex items-center justify-between gap-2 rounded-[14px] bg-[#EDE9E0] px-3.5 py-2.5"
                      >
                        <button
                          type="button"
                          onClick={() => toggleSectionVisibility(secId)}
                          className="flex items-center gap-2 text-[12px] font-medium text-[#141517] truncate cursor-pointer"
                        >
                          {hidden ? (
                            <EyeOff className="h-3.5 w-3.5 text-[#75777E]" />
                          ) : (
                            <Eye className="h-3.5 w-3.5 text-[#141517]" />
                          )}
                          <span className={hidden ? 'line-through text-[#75777E]' : ''}>
                            {SECTION_LABELS[secId]}
                          </span>
                        </button>
                        <div className="flex items-center gap-1 shrink-0">
                          <button
                            type="button"
                            disabled={idx === 0}
                            onClick={() => moveSection(secId, -1)}
                            aria-label={`Move ${SECTION_LABELS[secId]} up`}
                            className="rounded p-1 text-[#4E5056] hover:bg-[#FAF8F3] disabled:opacity-30 cursor-pointer"
                          >
                            <ArrowUp className="h-3.5 w-3.5" />
                          </button>
                          <button
                            type="button"
                            disabled={idx === preferences.sectionOrder.length - 1}
                            onClick={() => moveSection(secId, 1)}
                            aria-label={`Move ${SECTION_LABELS[secId]} down`}
                            className="rounded p-1 text-[#4E5056] hover:bg-[#FAF8F3] disabled:opacity-30 cursor-pointer"
                          >
                            <ArrowDown className="h-3.5 w-3.5" />
                          </button>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>
            </div>
          </>
        )}

        {activeTab === 'platforms' && (
          <>
            <IndexedHeader
              index="03"
              title="Connected Platforms"
              rightMeta={
                <span className="font-mono text-[11px] text-[#5C5E63]">
                  {profiles.length} active
                </span>
              }
            />
            <p className="text-[13px] text-[#4E5056]">
              Only selected platforms appear across your dashboard, problem discovery,
              recommendations, and similar problems.
            </p>

            {platformError && (
              <div className="flex items-center gap-2 rounded-[12px] border border-[#E6B8B8] bg-[#FCECEC] px-3.5 py-2.5 text-[12px] text-[#9E2B2B]">
                <AlertTriangle className="h-4 w-4 shrink-0" />
                <span>{platformError}</span>
              </div>
            )}

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 items-start">
              {platforms.map((plat) => {
                const connected = profiles.find((p) => p.platformId === plat.id);
                const isAdding = addingPlatform === plat.id;
                const isBusy =
                  platformBusyId === plat.id ||
                  (connected && platformBusyId === connected.id);

                return (
                  <div
                    key={plat.id}
                    className={`rounded-[16px] border p-4 space-y-3 ${
                      connected
                        ? 'border-[#141517] bg-[#F3D96B]/35'
                        : 'border-[#DDD7CB] bg-[#F4F1EA]'
                    }`}
                  >
                    <div className="flex items-center justify-between gap-2">
                      <div className="flex items-center gap-2.5 min-w-0">
                        <PlatformGlyph
                          platformId={plat.id}
                          className="h-5 w-5 text-[#141517] shrink-0"
                        />
                        <div className="min-w-0">
                          <p className="text-[14px] font-semibold text-[#141517] truncate">
                            {plat.name}
                          </p>
                          <p className="font-mono text-[11px] text-[#5C5E63] truncate">
                            {connected
                              ? `@${connected.username}`
                              : plat.supported
                                ? 'Auto-sync stats'
                                : 'Quick profile link'}
                          </p>
                        </div>
                      </div>

                      {connected ? (
                        <button
                          type="button"
                          disabled={Boolean(isBusy)}
                          onClick={() => void handleDisconnect(connected.id)}
                          className="inline-flex items-center gap-1 rounded-full border border-[#DDD7CB] bg-[#FAF8F3] px-3 py-1 text-[11px] font-medium text-[#9E2B2B] hover:bg-[#FCECEC] disabled:opacity-50 cursor-pointer"
                        >
                          <Trash2 className="h-3 w-3" />
                          <span>{isBusy ? 'Removing…' : 'Remove'}</span>
                        </button>
                      ) : isAdding ? (
                        <button
                          type="button"
                          onClick={() => {
                            setPlatformError(null);
                            setHandleInput('');
                            setAddingPlatform(null);
                          }}
                          className="inline-flex items-center gap-1 rounded-full border border-[#DDD7CB] bg-[#FAF8F3] px-3 py-1 text-[11px] font-medium text-[#4E5056] hover:text-[#141517] cursor-pointer"
                        >
                          <X className="h-3 w-3" />
                          <span>Cancel</span>
                        </button>
                      ) : (
                        <button
                          type="button"
                          onClick={() => {
                            setPlatformError(null);
                            setHandleInput('');
                            setAddingPlatform(plat.id);
                          }}
                          className="inline-flex items-center gap-1 rounded-full bg-[#141517] px-3 py-1 text-[11px] font-medium text-[#FAF8F3] hover:bg-[#242629] cursor-pointer"
                        >
                          <Plus className="h-3 w-3" />
                          <span>Add</span>
                        </button>
                      )}
                    </div>

                    {isAdding && !connected && (
                      <form
                        onSubmit={(e) => void handleConnectSubmit(e, plat.id)}
                        className="animate-wipe-in flex items-center gap-2 pt-1"
                      >
                        <input
                          type="text"
                          name="platform-handle"
                          autoComplete="off"
                          value={handleInput}
                          onChange={(e) => setHandleInput(e.target.value)}
                          placeholder="Username or profile URL"
                          className="flex-1 min-w-0 h-[34px] rounded-full border border-[#DDD7CB] bg-[#FAF8F3] px-3.5 font-mono text-[12px] text-[#141517] placeholder:text-[#75777E]"
                        />
                        <button
                          type="submit"
                          disabled={Boolean(isBusy)}
                          className="inline-flex h-[34px] items-center gap-1 rounded-full bg-[#141517] px-3.5 text-[12px] font-medium text-[#FAF8F3] hover:bg-[#242629] disabled:opacity-50 cursor-pointer"
                        >
                          <Check className="h-3.5 w-3.5" />
                          <span>{isBusy ? 'Saving…' : 'Save'}</span>
                        </button>
                      </form>
                    )}
                  </div>
                );
              })}
            </div>
          </>
        )}

        {activeTab === 'account' && (
          <>
            <IndexedHeader index="04" title="Account & Profile" />
            <div className="space-y-5 text-[13px] text-[#4E5056]">
              <form
                onSubmit={(e) => void handleSaveProfile(e)}
                className="rounded-[16px] border border-[#E5E0D5] bg-[#F4F1EA]/70 p-4 space-y-3"
              >
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div className="space-y-1">
                    <label
                      htmlFor="settings-first-name"
                      className="block font-mono text-[11px] font-medium uppercase text-[#4E5056]"
                    >
                      First Name
                    </label>
                    <input
                      id="settings-first-name"
                      type="text"
                      required
                      value={firstName}
                      onChange={(e) => setFirstName(e.target.value)}
                      className="w-full h-[38px] rounded-full border border-[#DDD7CB] bg-[#FAF8F3] px-4 text-[13px] text-[#141517]"
                    />
                  </div>
                  <div className="space-y-1">
                    <label
                      htmlFor="settings-last-name"
                      className="block font-mono text-[11px] font-medium uppercase text-[#4E5056]"
                    >
                      Last Name
                    </label>
                    <input
                      id="settings-last-name"
                      type="text"
                      required
                      value={lastName}
                      onChange={(e) => setLastName(e.target.value)}
                      className="w-full h-[38px] rounded-full border border-[#DDD7CB] bg-[#FAF8F3] px-4 text-[13px] text-[#141517]"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div className="space-y-1">
                    <label
                      htmlFor="settings-username"
                      className="block font-mono text-[11px] font-medium uppercase text-[#4E5056]"
                    >
                      Username
                    </label>
                    <input
                      id="settings-username"
                      type="text"
                      required
                      value={username}
                      onChange={(e) => setUsername(e.target.value)}
                      className="w-full h-[38px] rounded-full border border-[#DDD7CB] bg-[#FAF8F3] px-4 font-mono text-[13px] text-[#141517]"
                    />
                  </div>
                  {user.email && (
                    <div className="space-y-1">
                      <span className="block font-mono text-[11px] font-medium uppercase text-[#4E5056]">
                        Google Email
                      </span>
                      <div className="h-[38px] rounded-full border border-[#E5E0D5] bg-[#EDE9E0] px-4 flex items-center font-mono text-[12px] text-[#5C5E63] truncate">
                        {user.email}
                      </div>
                    </div>
                  )}
                </div>

                {profileError && (
                  <p className="text-[12px] text-[#B91C1C]">{profileError}</p>
                )}
                {profileSaved && (
                  <p className="text-[12px] text-[#16803C]">Profile updated.</p>
                )}

                <div className="flex items-center justify-between pt-1">
                  <button
                    type="submit"
                    disabled={profileSaving}
                    className="rounded-full bg-[#141517] px-4 py-2 text-[12px] font-medium text-[#FAF8F3] hover:bg-[#242629] disabled:opacity-50 cursor-pointer"
                  >
                    {profileSaving ? 'Saving…' : 'Save Profile'}
                  </button>
                  <button
                    type="button"
                    onClick={onLogout}
                    className="rounded-full border border-[#DDD7CB] bg-[#FAF8F3] px-4 py-2 text-[12px] font-medium text-[#141517] hover:bg-[#EDE9E0] cursor-pointer"
                  >
                    Log out
                  </button>
                </div>
              </form>

              <div className="rounded-[16px] border border-[#E6B8B8] bg-[#FCECEC]/65 p-4 space-y-3">
                <div className="space-y-1">
                  <p className="text-[13px] font-semibold text-[#9E2B2B]">
                    Delete account & data
                  </p>
                  <p className="text-[12px] leading-[18px] text-[#7A2E2E]">
                    Permanently removes your BakaCodes account, connected coding
                    profiles, synced stats, and preferences. This cannot be undone.
                  </p>
                </div>

                {deleteError && (
                  <div className="flex items-center gap-2 rounded-[10px] border border-[#E6B8B8] bg-[#FAF8F3] px-3 py-2 text-[12px] text-[#9E2B2B]">
                    <AlertTriangle className="h-4 w-4 shrink-0" />
                    <span>{deleteError}</span>
                  </div>
                )}

                {!confirmDelete ? (
                  <button
                    type="button"
                    onClick={() => {
                      setDeleteError(null);
                      setConfirmDelete(true);
                    }}
                    className="inline-flex items-center gap-2 rounded-full border border-[#D48A8A] bg-[#FAF8F3] px-4 py-2 text-[12px] font-medium text-[#9E2B2B] hover:bg-[#F9DADA] transition-colors cursor-pointer"
                  >
                    <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                    <span>Delete Account & Data</span>
                  </button>
                ) : (
                  <div className="flex flex-wrap items-center gap-2">
                    <button
                      type="button"
                      disabled={isDeleting}
                      onClick={() => void handleConfirmDelete()}
                      className="inline-flex items-center gap-2 rounded-full bg-[#B91C1C] px-4 py-2 text-[12px] font-medium text-[#FAF8F3] hover:bg-[#991B1B] disabled:opacity-60 transition-colors cursor-pointer"
                    >
                      <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                      <span>
                        {isDeleting ? 'Deleting…' : 'Yes, permanently delete everything'}
                      </span>
                    </button>
                    <button
                      type="button"
                      disabled={isDeleting}
                      onClick={() => setConfirmDelete(false)}
                      className="rounded-full border border-[#DDD7CB] bg-[#FAF8F3] px-4 py-2 text-[12px] font-medium text-[#141517] hover:bg-[#EDE9E0] disabled:opacity-60 cursor-pointer"
                    >
                      Cancel
                    </button>
                  </div>
                )}
              </div>
            </div>
          </>
        )}
      </section>
    </div>
  );
}
