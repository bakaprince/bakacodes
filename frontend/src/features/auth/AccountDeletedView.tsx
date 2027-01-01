import { useEffect, useState } from 'react';
import { Check, Loader2 } from 'lucide-react';
import { BakaLogo } from '../../components/icons/BakaLogo.js';
import { AmbientBackground } from '../../components/shared/AmbientBackground.js';

interface AccountDeletedViewProps {
  onFinish: () => void;
}

const CLEANUP_STEPS = [
  'Disconnecting coding profiles',
  'Removing synced stats & sheet progress',
  'Deleting your BakaCodes account',
];

export function AccountDeletedView({ onFinish }: AccountDeletedViewProps) {
  const [stepIdx, setStepIdx] = useState(0);

  useEffect(() => {
    const t1 = window.setTimeout(() => setStepIdx(1), 950);
    const t2 = window.setTimeout(() => setStepIdx(2), 1950);
    const t3 = window.setTimeout(() => setStepIdx(3), 2900);
    const done = window.setTimeout(() => onFinish(), 3600);

    return () => {
      window.clearTimeout(t1);
      window.clearTimeout(t2);
      window.clearTimeout(t3);
      window.clearTimeout(done);
    };
  }, [onFinish]);

  const progressPct = Math.min(100, Math.round(((stepIdx + 0.5) / 3.5) * 100));

  return (
    <div className="relative min-h-[100dvh] overflow-hidden bg-dot-matrix animate-drift-grid flex items-center justify-center p-4 sm:p-6">
      <AmbientBackground />

      <div className="relative z-10 w-full max-w-[460px] rounded-[24px] border border-[#DDD7CB] bg-[#FAF8F3] p-7 sm:p-8 shadow-xl space-y-6 text-center">
        <div className="flex justify-center">
          <div className="flex h-12 w-12 items-center justify-center rounded-[16px] bg-[#141517]">
            <BakaLogo size={28} />
          </div>
        </div>

        <div className="space-y-1.5">
          <span className="inline-block rounded-full bg-[#F5BCE0] px-3 py-0.5 font-mono text-[11px] font-semibold text-[#141517]">
            GOODBYE
          </span>
          <h1 className="text-[22px] font-semibold tracking-[-0.02em] text-[#141517]">
            {stepIdx >= 3 ? 'Everything has been deleted' : 'Deleting your data…'}
          </h1>
          <p className="text-[13px] text-[#5C5E63]">
            Thank you for using BakaCodes. Returning you to the sign-in page shortly.
          </p>
        </div>

        {/* Progress Bar */}
        <div className="h-2 w-full rounded-full bg-[#EDE9E0] overflow-hidden">
          <div
            className="h-full rounded-full bg-[#141517] transition-all duration-500 ease-out"
            style={{ width: `${stepIdx >= 3 ? 100 : progressPct}%` }}
          />
        </div>

        {/* Step Checklist */}
        <div className="space-y-2 text-left">
          {CLEANUP_STEPS.map((label, idx) => {
            const done = stepIdx > idx;
            const active = stepIdx === idx;
            return (
              <div
                key={label}
                className={`flex items-center gap-2.5 rounded-[12px] px-3.5 py-2 text-[12px] transition-colors ${
                  done
                    ? 'bg-[#AFC072]/35 text-[#141517]'
                    : active
                      ? 'bg-[#F3D96B]/45 text-[#141517] font-medium'
                      : 'bg-[#F4F1EA] text-[#75777E]'
                }`}
              >
                {done ? (
                  <Check className="h-3.5 w-3.5 shrink-0 text-[#16803C]" />
                ) : active ? (
                  <Loader2 className="h-3.5 w-3.5 shrink-0 animate-spin text-[#141517]" />
                ) : (
                  <span className="h-3.5 w-3.5 shrink-0 rounded-full border border-[#C5BEB0]" />
                )}
                <span>{label}</span>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}
