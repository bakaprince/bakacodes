import { useState } from 'react';
import type { WriteAccessMode } from '../../services/api.js';
import { IndexedHeader } from '../../components/shared/IndexedHeader.js';
import { HonestyPill } from '../../components/shared/HonestyPill.js';

export type TableDensity = 'comfortable' | 'compact';

interface SettingsViewProps {
  weeklyGoal: number;
  onChangeWeeklyGoal: (goal: number) => void;
  tableDensity: TableDensity;
  onChangeTableDensity: (density: TableDensity) => void;
  writeAccessMode: WriteAccessMode;
}

type SettingsTab = 'goals' | 'density' | 'security';

export function SettingsView({
  weeklyGoal,
  onChangeWeeklyGoal,
  tableDensity,
  onChangeTableDensity,
  writeAccessMode,
}: SettingsViewProps) {
  const [activeTab, setActiveTab] = useState<SettingsTab>('goals');

  return (
    <div className="grid grid-cols-1 md:grid-cols-12 gap-5">
      <aside className="md:col-span-3 space-y-1.5">
        {(
          [
            { id: 'goals', label: 'Practice Goals' },
            { id: 'density', label: 'Appearance & Density' },
            { id: 'security', label: 'Sync & Security' },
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
            <IndexedHeader index="01" title="Practice Goals" />
            <div className="space-y-3">
              <div className="flex items-center justify-between">
                <label htmlFor="weekly-goal-range" className="text-[13px] text-[#141517] font-medium">
                  Weekly Accepted Problem Target
                </label>
                <span className="rounded-full bg-[#F3D96B] px-3 py-0.5 font-mono text-[13px] font-semibold tabular-nums text-[#141517]">
                  {weeklyGoal} / week
                </span>
              </div>
              <input
                id="weekly-goal-range"
                type="range"
                min={5}
                max={35}
                step={1}
                value={weeklyGoal}
                onChange={(e) => onChangeWeeklyGoal(Number(e.target.value))}
                className="w-full accent-[#141517]"
              />
              <p className="text-[12px] text-[#75777E]">
                Stored locally in your browser preferences to calibrate your Dashboard goal.
              </p>
            </div>
          </>
        )}

        {activeTab === 'density' && (
          <>
            <IndexedHeader index="02" title="Appearance & Table Density" />
            <div className="space-y-3">
              <p className="text-[13px] text-[#4E5056]">
                Choose row height for Problem Discovery lists.
              </p>
              <div className="flex gap-3">
                {(['comfortable', 'compact'] as const).map((mode) => (
                  <button
                    key={mode}
                    type="button"
                    onClick={() => onChangeTableDensity(mode)}
                    className={`rounded-full px-4 py-2 text-[13px] capitalize transition-colors ${
                      tableDensity === mode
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

        {activeTab === 'security' && (
          <>
            <IndexedHeader index="03" title="Sync & Security Boundary" />
            <div className="space-y-3 text-[13px] text-[#4E5056]">
              <div className="flex items-center justify-between rounded-[12px] bg-[#EDE9E0] p-3.5">
                <span className="font-medium text-[#141517]">Worker Write-Access Mode</span>
                <HonestyPill
                  status={
                    writeAccessMode === 'restricted'
                      ? 'stale'
                      : writeAccessMode === 'token'
                        ? 'cached'
                        : 'live'
                  }
                  label={writeAccessMode.toUpperCase()}
                />
              </div>
              <p className="text-[12px] leading-[18px] text-[#75777E]">
                In production preview without user authentication, public profile
                mutations are restricted at the Cloudflare Worker API layer (`403
                WRITE_ACCESS_RESTRICTED`).
              </p>
            </div>
          </>
        )}
      </section>
    </div>
  );
}
