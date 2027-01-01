import { useState } from 'react';
import type { AuthUser, FocusMode, UpdatePreferencesInput, UserPreferences } from '@bakacodes/shared';
import { IndexedHeader } from '../../components/shared/IndexedHeader.js';

export type TableDensity = 'comfortable' | 'compact';

interface SettingsViewProps {
  user: AuthUser;
  preferences: UserPreferences;
  onUpdatePreferences: (patch: UpdatePreferencesInput) => Promise<void>;
  onLogout: () => void;
}

type SettingsTab = 'goals' | 'density' | 'account';

export function SettingsView({
  user,
  preferences,
  onUpdatePreferences,
  onLogout,
}: SettingsViewProps) {
  const [activeTab, setActiveTab] = useState<SettingsTab>('goals');
  const [saving, setSaving] = useState(false);

  const savePatch = async (patch: UpdatePreferencesInput) => {
    setSaving(true);
    try {
      await onUpdatePreferences(patch);
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="grid grid-cols-1 md:grid-cols-12 gap-5">
      <aside className="md:col-span-3 space-y-1.5">
        {(
          [
            { id: 'goals', label: 'Practice Goals' },
            { id: 'density', label: 'Appearance & Density' },
            { id: 'account', label: 'Account' },
          ] as const
        ).map((tab) => (
          <button
            key={tab.id}
            type="button"
            onClick={() => setActiveTab(tab.id)}
            className={`w-full text-left rounded-full px-4 py-2 text-[13px] transition-colors ${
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
            <IndexedHeader index="02" title="Appearance & Table Density" />
            <div className="space-y-3">
              <p className="text-[13px] text-[#4E5056]">
                Choose row height for Problem Discovery lists (saved to your account).
              </p>
              <div className="flex gap-3">
                {(['comfortable', 'compact'] as const).map((mode) => (
                  <button
                    key={mode}
                    type="button"
                    onClick={() => void savePatch({ tableDensity: mode })}
                    className={`rounded-full px-4 py-2 text-[13px] capitalize transition-colors ${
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
          </>
        )}

        {activeTab === 'account' && (
          <>
            <IndexedHeader index="03" title="Account" />
            <div className="space-y-4 text-[13px] text-[#4E5056]">
              <div className="flex items-center justify-between rounded-[12px] bg-[#EDE9E0] p-3.5">
                <span className="font-medium text-[#141517]">Signed in as</span>
                <span className="font-mono font-semibold text-[#141517]">@{user.username}</span>
              </div>
              <button
                type="button"
                onClick={onLogout}
                className="rounded-full bg-[#141517] px-5 py-2 text-[13px] font-medium text-[#FAF8F3] hover:bg-[#242629]"
              >
                Log out
              </button>
            </div>
          </>
        )}
      </section>
    </div>
  );
}
