import { useEffect, useRef, useState, type FormEvent } from 'react';
import {
  AlertTriangle,
  ArrowLeft,
  ArrowRight,
  AtSign,
  Check,
  ExternalLink,
  Link2,
  Loader2,
  User,
} from 'lucide-react';
import {
  extractPlatformHandle,
  type AuthUser,
  type ConnectedProfile,
  type PlatformDefinition,
  type PlatformId,
} from '@bakacodes/shared';
import {
  PlatformDotLabel,
  PlatformGlyph,
} from '../../components/icons/platforms/PlatformIcon.js';
import { AmbientBackground } from '../../components/shared/AmbientBackground.js';
import { api } from '../../services/api.js';

interface OnboardingWizardProps {
  user: AuthUser;
  platforms: PlatformDefinition[];
  onCompleteProfile: (input: {
    firstName: string;
    lastName: string;
    username: string;
  }) => Promise<void>;
  onConnectPlatform: (
    platformId: PlatformId,
    handle: string
  ) => Promise<ConnectedProfile>;
  onComplete: () => Promise<void>;
  onLogout: () => void;
}

export function OnboardingWizard({
  user,
  platforms,
  onCompleteProfile,
  onConnectPlatform,
  onComplete,
  onLogout,
}: OnboardingWizardProps) {
  const [step, setStep] = useState<1 | 2 | 3>(1);
  const [hasNavigated, setHasNavigated] = useState(false);
  const [stepDirection, setStepDirection] = useState<'forward' | 'backward'>(
    'forward'
  );

  const goToStep = (nextStep: 1 | 2 | 3) => {
    setHasNavigated(true);
    setStepDirection(nextStep >= step ? 'forward' : 'backward');
    setStep(nextStep);
  };

  // Step 1: Name & unique username
  const [firstName, setFirstName] = useState(user.firstName ?? '');
  const [lastName, setLastName] = useState(user.lastName ?? '');
  const [handleInput, setHandleInput] = useState(user.username ?? '');
  const [usernameStatus, setUsernameStatus] = useState<
    'idle' | 'checking' | 'available' | 'taken' | 'invalid'
  >('idle');
  const [profileError, setProfileError] = useState<string | null>(null);
  const [isSavingProfile, setIsSavingProfile] = useState(false);

  // Step 2 & 3: Platform selection & connection
  const [selectedPlatforms, setSelectedPlatforms] = useState<PlatformId[]>([
    'codeforces',
  ]);
  const [handles, setHandles] = useState<Record<string, string>>({});
  const [liveChecks, setLiveChecks] = useState<
    Record<
      string,
      {
        status: 'idle' | 'checking' | 'valid' | 'invalid';
        handle?: string;
        profileUrl?: string;
        message?: string;
      }
    >
  >({});
  const [results, setResults] = useState<
    Record<string, { ok: boolean; message: string; profileUrl?: string }>
  >({});
  const [isConnecting, setIsConnecting] = useState(false);
  const validationTimers = useRef<Record<string, number>>({});

  useEffect(() => {
    return () => {
      Object.values(validationTimers.current).forEach((t) =>
        window.clearTimeout(t)
      );
    };
  }, []);

  const handlePlatformInputChange = (pid: PlatformId, value: string) => {
    setHandles((prev) => ({ ...prev, [pid]: value }));
    setResults((prev) => {
      if (!prev[pid]) return prev;
      const next = { ...prev };
      delete next[pid];
      return next;
    });

    if (validationTimers.current[pid]) {
      window.clearTimeout(validationTimers.current[pid]);
    }

    const trimmed = value.trim();
    if (!trimmed) {
      setLiveChecks((prev) => ({ ...prev, [pid]: { status: 'idle' } }));
      return;
    }

    const extracted = extractPlatformHandle(pid, trimmed);
    if (!extracted.handle) {
      setLiveChecks((prev) => ({
        ...prev,
        [pid]: {
          status: 'invalid',
          message: extracted.error ?? 'Invalid username or profile URL.',
        },
      }));
      return;
    }

    setLiveChecks((prev) => ({
      ...prev,
      [pid]: { status: 'checking', handle: extracted.handle ?? undefined },
    }));

    validationTimers.current[pid] = window.setTimeout(() => {
      api
        .validateProfileHandle(pid, trimmed)
        .then((res) => {
          setLiveChecks((prev) => ({
            ...prev,
            [pid]: res.valid
              ? {
                  status: 'valid',
                  handle: res.handle,
                  profileUrl: res.profileUrl,
                }
              : {
                  status: 'invalid',
                  handle: res.handle,
                  message: res.error ?? 'Profile not found.',
                },
          }));
        })
        .catch(() => {
          setLiveChecks((prev) => ({
            ...prev,
            [pid]: { status: 'idle' },
          }));
        });
    }, 450);
  };

  const supported = platforms.filter((p) => p.supported);
  const linkOnlyPlatforms = platforms.filter((p) => !p.supported && p.linkOnly);

  // Live username availability check
  useEffect(() => {
    if (step !== 1) return;
    const trimmed = handleInput.trim();
    if (
      trimmed.length < 3 ||
      trimmed.length > 32 ||
      !/^[a-zA-Z0-9._-]+$/.test(trimmed)
    ) {
      setUsernameStatus(trimmed.length === 0 ? 'idle' : 'invalid');
      return;
    }

    setUsernameStatus('checking');
    const timer = window.setTimeout(() => {
      api
        .checkUsernameAvailable(trimmed)
        .then((res) => {
          setUsernameStatus(res.available ? 'available' : 'taken');
        })
        .catch(() => {
          setUsernameStatus('idle');
        });
    }, 300);

    return () => window.clearTimeout(timer);
  }, [handleInput, step]);

  const handleProfileSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setProfileError(null);

    const fn = firstName.trim();
    const ln = lastName.trim();
    const un = handleInput.trim();

    if (!fn) {
      setProfileError('Please enter your first name.');
      return;
    }
    if (!ln) {
      setProfileError('Please enter your last name.');
      return;
    }
    if (un.length < 3 || !/^[a-zA-Z0-9._-]+$/.test(un)) {
      setProfileError(
        'Username must be at least 3 characters (letters, numbers, ., _, -).'
      );
      return;
    }
    if (usernameStatus === 'taken') {
      setProfileError(`"@${un}" is already taken. Please pick another username.`);
      return;
    }

    setIsSavingProfile(true);
    try {
      await onCompleteProfile({ firstName: fn, lastName: ln, username: un });
      goToStep(2);
    } catch (err) {
      setProfileError(
        err instanceof Error ? err.message : 'Could not save your profile.'
      );
    } finally {
      setIsSavingProfile(false);
    }
  };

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

    for (const pid of selectedPlatforms) {
      if (results[pid]?.ok) {
        nextResults[pid] = results[pid];
        continue;
      }

      const handle = (handles[pid] ?? '').trim();
      if (!handle) {
        nextResults[pid] = {
          ok: false,
          message: 'Please enter a username or go back to unselect this platform.',
        };
        continue;
      }

      try {
        const profile = await onConnectPlatform(pid, handle);
        nextResults[pid] = {
          ok: true,
          message: `Connected @${profile.username}`,
          profileUrl: profile.profileUrl,
        };
      } catch (err) {
        nextResults[pid] = {
          ok: false,
          message: err instanceof Error ? err.message : 'Could not verify this handle.',
        };
      }
    }

    setResults(nextResults);

    if (
      selectedPlatforms.length > 0 &&
      selectedPlatforms.every((pid) => nextResults[pid]?.ok)
    ) {
      try {
        await onComplete();
      } catch (err) {
        setProfileError(
          err instanceof Error ? err.message : 'Could not complete setup.'
        );
      }
    }

    setIsConnecting(false);
  };

  const stepBadgeText =
    step === 1
      ? 'STEP 1 OF 3 · YOUR PROFILE'
      : `STEP ${step} OF 3 · WELCOME @${handleInput.trim() || user.username}`;

  const stepTitle =
    step === 1
      ? 'Tell us a bit about yourself'
      : step === 2
        ? 'Which coding platforms do you want to integrate?'
        : 'Enter your usernames to fetch your profiles';

  const stepSubtitle =
    step === 1
      ? 'Set your name and choose a unique BakaCodes username before connecting your platforms.'
      : step === 2
        ? 'Select the platforms you actively use. We will automatically fetch your profile links and stats.'
        : 'Public handles only — we save them to your account so your dashboard loads automatically next time.';

  return (
    <div className="relative min-h-[100dvh] overflow-hidden bg-dot-matrix animate-drift-grid flex items-center justify-center p-4 sm:p-6">
      <AmbientBackground />
      <div className="animate-step-forward relative z-10 w-full max-w-[720px] max-h-[min(560px,calc(100dvh-2rem))] rounded-[24px] border border-[#DDD7CB] bg-[#FAF8F3] p-5 sm:p-8 shadow-xl flex flex-col">
        <div className="shrink-0 flex items-start justify-between gap-3 pb-5">
          <div>
            <span className="inline-block rounded-full bg-[#F5BCE0] px-3 py-0.5 font-mono text-[11px] font-semibold text-[#141517]">
              {stepBadgeText}
            </span>
            <h1 className="mt-2 text-[22px] font-semibold tracking-[-0.02em] text-[#141517]">
              {stepTitle}
            </h1>
            <p className="mt-1 text-[13px] text-[#5C5E63]">{stepSubtitle}</p>
          </div>
          <button
            type="button"
            onClick={onLogout}
            className="shrink-0 rounded-full border border-[#DDD7CB] bg-[#F4F1EA] px-3 py-1 text-[11px] font-medium text-[#5C5E63] hover:text-[#141517] cursor-pointer"
          >
            Sign out
          </button>
        </div>

        {step === 1 ? (
          <form
            key="step-1"
            onSubmit={handleProfileSubmit}
            className={`flex-1 min-h-0 flex flex-col ${
              hasNavigated
                ? stepDirection === 'forward'
                  ? 'animate-step-forward'
                  : 'animate-step-backward'
                : ''
            }`}
          >
            <div className="flex-1 min-h-0 overflow-y-auto pr-1 space-y-4">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="space-y-1.5">
                  <label
                    htmlFor="onboard-first-name"
                    className="block font-mono text-[11px] font-medium uppercase text-[#4E5056]"
                  >
                    First Name
                  </label>
                  <div className="relative">
                    <User
                      className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-[#75777E]"
                      aria-hidden="true"
                    />
                    <input
                      id="onboard-first-name"
                      type="text"
                      required
                      value={firstName}
                      onChange={(e) => setFirstName(e.target.value)}
                      placeholder="e.g. Ada"
                      className="w-full h-[42px] rounded-full border border-[#DDD7CB] bg-[#F4F1EA] pl-10 pr-4 text-[13px] text-[#141517] placeholder:text-[#75777E] focus:outline-none focus:border-[#141517]"
                    />
                  </div>
                </div>

                <div className="space-y-1.5">
                  <label
                    htmlFor="onboard-last-name"
                    className="block font-mono text-[11px] font-medium uppercase text-[#4E5056]"
                  >
                    Last Name
                  </label>
                  <div className="relative">
                    <User
                      className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-[#75777E]"
                      aria-hidden="true"
                    />
                    <input
                      id="onboard-last-name"
                      type="text"
                      required
                      value={lastName}
                      onChange={(e) => setLastName(e.target.value)}
                      placeholder="e.g. Lovelace"
                      className="w-full h-[42px] rounded-full border border-[#DDD7CB] bg-[#F4F1EA] pl-10 pr-4 text-[13px] text-[#141517] placeholder:text-[#75777E] focus:outline-none focus:border-[#141517]"
                    />
                  </div>
                </div>
              </div>

              <div className="space-y-1.5">
                <div className="flex items-center justify-between">
                  <label
                    htmlFor="onboard-username"
                    className="block font-mono text-[11px] font-medium uppercase text-[#4E5056]"
                  >
                    Unique Username
                  </label>
                  {usernameStatus === 'checking' && (
                    <span className="inline-flex items-center gap-1 font-mono text-[11px] text-[#5C5E63]">
                      <Loader2 className="h-3 w-3 animate-spin" />
                      Checking…
                    </span>
                  )}
                  {usernameStatus === 'available' && (
                    <span className="inline-flex items-center gap-1 font-mono text-[11px] text-[#16803C]">
                      <Check className="h-3 w-3" />
                      Available
                    </span>
                  )}
                  {usernameStatus === 'taken' && (
                    <span className="font-mono text-[11px] text-[#B91C1C]">
                      Already taken
                    </span>
                  )}
                  {usernameStatus === 'invalid' && (
                    <span className="font-mono text-[11px] text-[#B91C1C]">
                      Min 3 chars (a-z, 0-9, ., _, -)
                    </span>
                  )}
                </div>
                <div className="relative">
                  <AtSign
                    className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-[#75777E]"
                    aria-hidden="true"
                  />
                  <input
                    id="onboard-username"
                    type="text"
                    required
                    value={handleInput}
                    onChange={(e) => setHandleInput(e.target.value)}
                    placeholder="e.g. algo_coder"
                    className="w-full h-[42px] rounded-full border border-[#DDD7CB] bg-[#F4F1EA] pl-10 pr-4 font-mono text-[13px] text-[#141517] placeholder:text-[#75777E] focus:outline-none focus:border-[#141517]"
                  />
                </div>
              </div>

              {profileError && (
                <div className="flex items-center gap-2 rounded-[12px] border border-[#E6B8B8] bg-[#FCECEC] px-3.5 py-2.5 text-[12px] text-[#9E2B2B]">
                  <AlertTriangle className="h-4 w-4 shrink-0" />
                  <span>{profileError}</span>
                </div>
              )}
            </div>

            <div className="shrink-0 flex justify-end pt-4 mt-4 border-t border-[#E8E3D8]">
              <button
                type="submit"
                disabled={isSavingProfile || usernameStatus === 'taken'}
                className="inline-flex h-[40px] items-center gap-2 rounded-full bg-[#141517] px-6 text-[13px] font-medium text-[#FAF8F3] hover:bg-[#242629] disabled:opacity-50 cursor-pointer"
              >
                <span>{isSavingProfile ? 'Saving…' : 'Continue'}</span>
                <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </button>
            </div>
          </form>
        ) : step === 2 ? (
          <div
            key="step-2"
            className={`flex-1 min-h-0 flex flex-col ${
              stepDirection === 'forward'
                ? 'animate-step-forward'
                : 'animate-step-backward'
            }`}
          >
            <div className="flex-1 min-h-0 overflow-y-auto pr-1 space-y-5">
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
                        Auto-sync stats
                      </p>
                    </button>
                  );
                })}
              </div>

              {linkOnlyPlatforms.length > 0 && (
                <div className="space-y-2">
                  <div className="flex items-center gap-1.5 font-mono text-[11px] font-medium text-[#5C5E63]">
                    <Link2 className="h-3 w-3" aria-hidden="true" />
                    <span>Profile Link Only · Stats sync coming soon</span>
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
                            Quick profile link
                          </p>
                        </button>
                      );
                    })}
                  </div>
                </div>
              )}
            </div>

            <div className="shrink-0 flex items-center justify-between pt-4 mt-4 border-t border-[#E8E3D8]">
              <button
                type="button"
                onClick={() => goToStep(1)}
                className="inline-flex h-[40px] items-center gap-1.5 rounded-full border border-[#DDD7CB] bg-[#FAF8F3] px-4 text-[13px] font-medium text-[#141517] hover:bg-[#EDE9E0] cursor-pointer"
              >
                <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
                <span>Back</span>
              </button>

              <button
                type="button"
                disabled={selectedPlatforms.length === 0}
                onClick={() => goToStep(3)}
                className="inline-flex h-[40px] items-center gap-2 rounded-full bg-[#141517] px-5 text-[13px] font-medium text-[#FAF8F3] hover:bg-[#242629] disabled:opacity-45 cursor-pointer"
              >
                <span>Continue ({selectedPlatforms.length})</span>
                <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </button>
            </div>
          </div>
        ) : (
          <form
            key="step-3"
            onSubmit={handleConnectSubmit}
            className={`flex-1 min-h-0 flex flex-col ${
              stepDirection === 'forward'
                ? 'animate-step-forward'
                : 'animate-step-backward'
            }`}
          >
            <div className="flex-1 min-h-0 overflow-y-auto pr-1 space-y-3">
              {selectedPlatforms.map((pid) => {
                const res = results[pid];
                const live = liveChecks[pid];
                const placeholderByPlatform: Record<PlatformId, string> = {
                  codeforces: 'Username or profile URL (e.g. tourist)',
                  leetcode: 'Username or profile URL (e.g. neetcode)',
                  atcoder: 'Username or profile URL (e.g. chokudai)',
                  codechef: 'Username or CodeChef profile URL',
                  geeksforgeeks: 'Username or GeeksforGeeks profile URL',
                  hackerrank: 'Username or HackerRank profile URL',
                };
                const errorMessage =
                  res && !res.ok
                    ? res.message
                    : live?.status === 'invalid'
                      ? live.message
                      : null;

                return (
                  <div
                    key={pid}
                    className="rounded-[16px] border border-[#DDD7CB] bg-[#F4F1EA] p-4 space-y-2"
                  >
                    <div className="flex items-center justify-between gap-2">
                      <PlatformDotLabel platformId={pid} />
                      {res?.ok && res.profileUrl ? (
                        <a
                          href={res.profileUrl}
                          target="_blank"
                          rel="noreferrer"
                          className="inline-flex items-center gap-1 font-mono text-[11px] text-[#16803C] hover:underline"
                        >
                          {res.message}
                          <ExternalLink className="h-3 w-3" />
                        </a>
                      ) : live?.status === 'checking' ? (
                        <span className="inline-flex items-center gap-1 font-mono text-[11px] text-[#5C5E63]">
                          <Loader2 className="h-3 w-3 animate-spin" />
                          Checking…
                        </span>
                      ) : live?.status === 'valid' && live.profileUrl ? (
                        <a
                          href={live.profileUrl}
                          target="_blank"
                          rel="noreferrer"
                          className="inline-flex items-center gap-1 font-mono text-[11px] text-[#16803C] hover:underline"
                        >
                          <Check className="h-3 w-3" />
                          Valid (@{live.handle})
                          <ExternalLink className="h-3 w-3" />
                        </a>
                      ) : live?.status === 'invalid' ? (
                        <span className="font-mono text-[11px] text-[#B91C1C]">
                          Not valid
                        </span>
                      ) : null}
                    </div>

                    <input
                      type="text"
                      value={handles[pid] ?? ''}
                      onChange={(e) =>
                        handlePlatformInputChange(pid, e.target.value)
                      }
                      placeholder={placeholderByPlatform[pid]}
                      className="w-full h-[38px] rounded-full border border-[#DDD7CB] bg-[#FAF8F3] px-4 font-mono text-[13px] text-[#141517] placeholder:text-[#75777E]"
                    />

                    {errorMessage && (
                      <div className="flex items-center gap-1.5 text-[12px] text-[#B91C1C]">
                        <AlertTriangle className="h-3.5 w-3.5 shrink-0" />
                        <span>{errorMessage}</span>
                      </div>
                    )}
                  </div>
                );
              })}
            </div>

            <div className="shrink-0 flex flex-wrap items-center justify-between gap-3 pt-4 mt-4 border-t border-[#E8E3D8]">
              <button
                type="button"
                onClick={() => goToStep(2)}
                className="inline-flex h-[38px] items-center gap-1.5 rounded-full border border-[#DDD7CB] bg-[#FAF8F3] px-4 text-[13px] font-medium text-[#141517] hover:bg-[#EDE9E0] cursor-pointer"
              >
                <ArrowLeft className="h-3.5 w-3.5" />
                Back
              </button>

              <button
                type="submit"
                disabled={isConnecting}
                className="inline-flex h-[38px] items-center gap-2 rounded-full bg-[#141517] px-5 text-[13px] font-medium text-[#FAF8F3] hover:bg-[#242629] disabled:opacity-50 cursor-pointer"
              >
                <span>
                  {isConnecting ? 'Connecting…' : 'Connect & Open Dashboard'}
                </span>
                <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </button>
            </div>
          </form>
        )}
      </div>
    </div>
  );
}
