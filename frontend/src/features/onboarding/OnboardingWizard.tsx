import { useState, type FormEvent } from 'react';
import {
  AlertTriangle,
  ArrowLeft,
  ArrowRight,
  Check,
  ExternalLink,
  Link2,
} from 'lucide-react';
import type {
  ConnectedProfile,
  PlatformDefinition,
  PlatformId,
} from '@bakacodes/shared';
import {
  PlatformDotLabel,
  PlatformGlyph,
} from '../../components/icons/platforms/PlatformIcon.js';

interface OnboardingWizardProps {
  username: string;
  platforms: PlatformDefinition[];
  onConnectPlatform: (
    platformId: PlatformId,
    handle: string
  ) => Promise<ConnectedProfile>;
  onComplete: () => void;
}

export function OnboardingWizard({
  username,
  platforms,
  onConnectPlatform,
  onComplete,
}: OnboardingWizardProps) {
  const [step, setStep] = useState<1 | 2>(1);
  const [selectedPlatforms, setSelectedPlatforms] = useState<PlatformId[]>([
    'codeforces',
  ]);
  const [handles, setHandles] = useState<Record<string, string>>({});
  const [results, setResults] = useState<
    Record<string, { ok: boolean; message: string; profileUrl?: string }>
  >({});
  const [isConnecting, setIsConnecting] = useState(false);

  const supported = platforms.filter((p) => p.supported);
  const linkOnlyPlatforms = platforms.filter((p) => !p.supported && p.linkOnly);

  const togglePlatform = (id: PlatformId) => {
    setSelectedPlatforms((prev) =>
      prev.includes(id) ? prev.filter((p) => p !== id) : [...prev, id]
    );
  };

  const handleConnectSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setIsConnecting(true);
    const nextResults: Record<
      string,
      { ok: boolean; message: string; profileUrl?: string }
    > = {};

    let anySuccess = false;

    for (const pid of selectedPlatforms) {
      const handle = (handles[pid] ?? '').trim();
      if (!handle) {
        nextResults[pid] = {
          ok: false,
          message: 'Please enter a username or remove this platform.',
        };
        continue;
      }

      try {
        const profile = await onConnectPlatform(pid, handle);
        anySuccess = true;
        nextResults[pid] = {
          ok: true,
          message: `Connected @${profile.username}`,
          profileUrl: profile.profileUrl,
        };
      } catch (err) {
        nextResults[pid] = {
          ok: false,
          message: err instanceof Error ? err.message : 'Validation failed.',
        };
      }
    }

    setResults(nextResults);
    setIsConnecting(false);

    if (anySuccess && Object.values(nextResults).every((r) => r.ok)) {
      onComplete();
    }
  };

  return (
    <div className="min-h-screen bg-dot-matrix flex items-center justify-center p-4 sm:p-6">
      <div className="w-full max-w-[720px] rounded-[24px] border border-[#DDD7CB] bg-[#FAF8F3] p-6 sm:p-8 shadow-xl space-y-6">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <span className="inline-block rounded-full bg-[#F5BCE0] px-3 py-0.5 font-mono text-[11px] font-semibold text-[#141517]">
              STEP {step} OF 2 · WELCOME @{username}
            </span>
            <h1 className="mt-2 text-[22px] font-semibold tracking-[-0.02em] text-[#141517]">
              {step === 1
                ? 'Which coding platforms do you want to integrate?'
                : 'Enter your usernames to fetch your profiles'}
            </h1>
            <p className="mt-1 text-[13px] text-[#5C5E63]">
              {step === 1
                ? 'Select the platforms you actively use. We will automatically fetch your profile links and stats.'
                : 'Public handles only — we save them to your account so your dashboard loads automatically next time.'}
            </p>
          </div>
        </div>

        {step === 1 ? (
          <div className="space-y-5">
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              {supported.map((p) => {
                const selected = selectedPlatforms.includes(p.id);
                return (
                  <button
                    key={p.id}
                    type="button"
                    onClick={() => togglePlatform(p.id)}
                    className={`rounded-[16px] border p-4 text-left transition-colors ${
                      selected
                        ? 'border-[#141517] bg-[#F3D96B]'
                        : 'border-[#DDD7CB] bg-[#F4F1EA] hover:bg-[#EDE9E0]'
                    }`}
                  >
                    <div className="flex items-center justify-between">
                      <PlatformGlyph platformId={p.id} className="h-5 w-5 text-[#141517]" />
                      <span
                        className={`flex h-5 w-5 items-center justify-center rounded-full ${
                          selected
                            ? 'bg-[#141517] text-[#FAF8F3]'
                            : 'border border-[#C5BEB0] bg-[#FAF8F3]'
                        }`}
                      >
                        {selected && <Check className="h-3 w-3" />}
                      </span>
                    </div>
                    <p className="mt-3 text-[14px] font-semibold text-[#141517]">
                      {p.name}
                    </p>
                    <p className="mt-0.5 text-[11px] text-[#4E5056]">
                      Official / Public API
                    </p>
                  </button>
                );
              })}
            </div>

            {linkOnlyPlatforms.length > 0 && (
              <div className="space-y-2">
                <div className="flex items-center gap-1.5 font-mono text-[11px] font-medium text-[#5C5E63]">
                  <Link2 className="h-3 w-3" aria-hidden="true" />
                  <span>Link Profile Only (Direct URL · No Live API Stats)</span>
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                  {linkOnlyPlatforms.map((p) => {
                    const selected = selectedPlatforms.includes(p.id);
                    return (
                      <button
                        key={p.id}
                        type="button"
                        onClick={() => togglePlatform(p.id)}
                        className={`rounded-[16px] border p-3.5 text-left transition-colors ${
                          selected
                            ? 'border-[#141517] bg-[#B9CBEF]'
                            : 'border-dashed border-[#C5BEB0] bg-[#EDE9E0]/60 hover:bg-[#EDE9E0]'
                        }`}
                      >
                        <div className="flex items-center justify-between">
                          <PlatformGlyph platformId={p.id} className="h-4 w-4 text-[#141517]" />
                          <span
                            className={`flex h-5 w-5 items-center justify-center rounded-full ${
                              selected
                                ? 'bg-[#141517] text-[#FAF8F3]'
                                : 'border border-[#C5BEB0] bg-[#FAF8F3]'
                            }`}
                          >
                            {selected && <Check className="h-3 w-3" />}
                          </span>
                        </div>
                        <p className="mt-2.5 text-[13px] font-semibold text-[#141517]">
                          {p.name}
                        </p>
                        <p className="mt-0.5 text-[11px] text-[#4E5056]">
                          Link only
                        </p>
                      </button>
                    );
                  })}
                </div>
              </div>
            )}

            <div className="flex items-center justify-between pt-2">
              <button
                type="button"
                onClick={onComplete}
                className="text-[13px] font-medium text-[#5C5E63] hover:text-[#141517]"
              >
                Skip for now →
              </button>

              <button
                type="button"
                disabled={selectedPlatforms.length === 0}
                onClick={() => setStep(2)}
                className="inline-flex h-[40px] items-center gap-2 rounded-full bg-[#141517] px-5 text-[13px] font-medium text-[#FAF8F3] hover:bg-[#242629] disabled:opacity-45"
              >
                <span>Continue ({selectedPlatforms.length})</span>
                <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </button>
            </div>
          </div>
        ) : (
          <form onSubmit={handleConnectSubmit} className="space-y-4">
            <div className="space-y-3">
              {selectedPlatforms.map((pid) => {
                const res = results[pid];
                return (
                  <div
                    key={pid}
                    className="rounded-[16px] border border-[#DDD7CB] bg-[#F4F1EA] p-4 space-y-2"
                  >
                    <div className="flex items-center justify-between">
                      <PlatformDotLabel platformId={pid} />
                      {res?.ok && res.profileUrl && (
                        <a
                          href={res.profileUrl}
                          target="_blank"
                          rel="noreferrer"
                          className="inline-flex items-center gap-1 font-mono text-[11px] text-[#16803C] hover:underline"
                        >
                          {res.message}
                          <ExternalLink className="h-3 w-3" />
                        </a>
                      )}
                    </div>

                    <input
                      type="text"
                      value={handles[pid] ?? ''}
                      onChange={(e) =>
                        setHandles((prev) => ({ ...prev, [pid]: e.target.value }))
                      }
                      placeholder={
                        pid === 'codeforces'
                          ? 'Enter Codeforces handle (e.g. tourist)'
                          : pid === 'leetcode'
                            ? 'Enter LeetCode username (e.g. neetcode)'
                            : 'Enter AtCoder handle (e.g. chokudai)'
                      }
                      className="w-full h-[38px] rounded-full border border-[#DDD7CB] bg-[#FAF8F3] px-4 font-mono text-[13px] text-[#141517] placeholder:text-[#75777E]"
                    />

                    {res && !res.ok && (
                      <div className="flex items-center gap-1.5 text-[12px] text-[#B91C1C]">
                        <AlertTriangle className="h-3.5 w-3.5 shrink-0" />
                        <span>{res.message}</span>
                      </div>
                    )}
                  </div>
                );
              })}
            </div>

            <div className="flex flex-wrap items-center justify-between gap-3 pt-2">
              <button
                type="button"
                onClick={() => setStep(1)}
                className="inline-flex h-[38px] items-center gap-1.5 rounded-full border border-[#DDD7CB] bg-[#FAF8F3] px-4 text-[13px] font-medium text-[#141517]"
              >
                <ArrowLeft className="h-3.5 w-3.5" />
                Back
              </button>

              <div className="flex items-center gap-2">
                {Object.values(results).some((r) => r.ok) && (
                  <button
                    type="button"
                    onClick={onComplete}
                    className="h-[38px] rounded-full border border-[#DDD7CB] bg-[#FAF8F3] px-4 text-[13px] font-medium text-[#141517]"
                  >
                    Go to Dashboard
                  </button>
                )}
                <button
                  type="submit"
                  disabled={isConnecting}
                  className="inline-flex h-[38px] items-center gap-2 rounded-full bg-[#141517] px-5 text-[13px] font-medium text-[#FAF8F3] hover:bg-[#242629] disabled:opacity-50"
                >
                  <span>
                    {isConnecting ? 'Validating & Saving…' : 'Connect & Open Dashboard'}
                  </span>
                  <ArrowRight className="h-4 w-4" aria-hidden="true" />
                </button>
              </div>
            </div>
          </form>
        )}
      </div>
    </div>
  );
}
