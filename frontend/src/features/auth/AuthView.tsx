import { useState, type FormEvent } from 'react';
import { AlertTriangle, ArrowRight, Lock, User } from 'lucide-react';

interface AuthViewProps {
  onLogin: (username: string, password: string) => Promise<void>;
  onSignup: (username: string, password: string) => Promise<void>;
}

export function AuthView({ onLogin, onSignup }: AuthViewProps) {
  const [mode, setMode] = useState<'login' | 'signup'>('login');
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setError(null);

    const trimmedUser = username.trim();
    if (trimmedUser.length < 3) {
      setError('Username must be at least 3 characters.');
      return;
    }
    if (password.length < 8) {
      setError('Password must be at least 8 characters.');
      return;
    }

    setIsSubmitting(true);
    try {
      if (mode === 'login') {
        await onLogin(trimmedUser, password);
      } else {
        await onSignup(trimmedUser, password);
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Authentication failed.');
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="min-h-screen bg-dot-matrix flex items-center justify-center p-4 sm:p-6">
      <div className="w-full max-w-[920px] grid grid-cols-1 md:grid-cols-12 rounded-[24px] overflow-hidden border border-[#DDD7CB] bg-[#FAF8F3] shadow-xl">
        {/* Left Obsidian Brand Panel */}
        <div className="md:col-span-5 bg-[#141517] text-[#FAF8F3] p-7 sm:p-8 flex flex-col justify-between gap-8">
          <div>
            <span className="text-[22px] font-bold tracking-tight text-[#FAF8F3]">
              bakacodes
            </span>
            <p className="mt-1 font-mono text-[11px] text-[#F5BCE0]">
              ONE PLACE. EVERY PLATFORM.
            </p>
          </div>

          <div className="space-y-4">
            <h1 className="text-[24px] leading-[30px] font-semibold tracking-[-0.02em]">
              Your unified DSA command centre.
            </h1>
            <p className="text-[13px] leading-[20px] text-[#8C8D92]">
              Connect your Codeforces, LeetCode, and AtCoder handles once. Every time
              you sign in, your verified stats, custom dashboard layout, and practice
              queue load automatically.
            </p>
          </div>

          <div className="grid grid-cols-2 gap-2.5 text-[11px]">
            <div className="rounded-[12px] bg-[#F3D96B] p-3 text-[#141517]">
              <p className="font-mono font-semibold">LIVE SYNC</p>
              <p className="mt-0.5 text-[#141517]/80">Public handles only</p>
            </div>
            <div className="rounded-[12px] bg-[#F5BCE0] p-3 text-[#141517]">
              <p className="font-mono font-semibold">CUSTOM</p>
              <p className="mt-0.5 text-[#141517]/80">Saved per account</p>
            </div>
          </div>
        </div>

        {/* Right Auth Form */}
        <div className="md:col-span-7 p-7 sm:p-9 flex flex-col justify-center">
          <div className="flex items-center gap-2 rounded-full bg-[#EDE9E0] p-1 w-fit mb-6">
            <button
              type="button"
              onClick={() => {
                setMode('login');
                setError(null);
              }}
              className={`rounded-full px-4 py-1.5 text-[12px] font-medium transition-colors ${
                mode === 'login'
                  ? 'bg-[#141517] text-[#FAF8F3]'
                  : 'text-[#4E5056] hover:text-[#141517]'
              }`}
            >
              Sign In
            </button>
            <button
              type="button"
              onClick={() => {
                setMode('signup');
                setError(null);
              }}
              className={`rounded-full px-4 py-1.5 text-[12px] font-medium transition-colors ${
                mode === 'signup'
                  ? 'bg-[#141517] text-[#FAF8F3]'
                  : 'text-[#4E5056] hover:text-[#141517]'
              }`}
            >
              Create Account
            </button>
          </div>

          <h2 className="text-[22px] font-semibold tracking-[-0.02em] text-[#141517]">
            {mode === 'login' ? 'Welcome back' : 'Create your BakaCodes account'}
          </h2>
          <p className="mt-1 text-[13px] text-[#5C5E63]">
            {mode === 'login'
              ? 'Sign in with your BakaCodes username and password.'
              : 'Pick a username and password to save your coding profiles and dashboard.'}
          </p>

          <form onSubmit={handleSubmit} className="mt-6 space-y-4">
            <div className="space-y-1.5">
              <label
                htmlFor="auth-username"
                className="block font-mono text-[11px] font-medium uppercase text-[#4E5056]"
              >
                Username
              </label>
              <div className="relative">
                <User
                  className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-[#75777E]"
                  aria-hidden="true"
                />
                <input
                  id="auth-username"
                  type="text"
                  autoComplete="username"
                  value={username}
                  onChange={(e) => setUsername(e.target.value)}
                  placeholder="e.g. bakacoder"
                  className="w-full h-[42px] rounded-full border border-[#DDD7CB] bg-[#F4F1EA] pl-10 pr-4 font-mono text-[13px] text-[#141517] placeholder:text-[#75777E]"
                />
              </div>
            </div>

            <div className="space-y-1.5">
              <label
                htmlFor="auth-password"
                className="block font-mono text-[11px] font-medium uppercase text-[#4E5056]"
              >
                Password
              </label>
              <div className="relative">
                <Lock
                  className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-[#75777E]"
                  aria-hidden="true"
                />
                <input
                  id="auth-password"
                  type="password"
                  autoComplete={mode === 'login' ? 'current-password' : 'new-password'}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="Minimum 8 characters"
                  className="w-full h-[42px] rounded-full border border-[#DDD7CB] bg-[#F4F1EA] pl-10 pr-4 text-[13px] text-[#141517] placeholder:text-[#75777E]"
                />
              </div>
            </div>

            {error && (
              <div
                role="alert"
                className="flex items-center gap-2 rounded-[12px] border border-[#DC2626]/30 bg-[#FEE2E2] px-3.5 py-2.5 text-[12px] text-[#B91C1C]"
              >
                <AlertTriangle className="h-4 w-4 shrink-0" aria-hidden="true" />
                <span>{error}</span>
              </div>
            )}

            <button
              type="submit"
              disabled={isSubmitting}
              className="w-full h-[42px] inline-flex items-center justify-center gap-2 rounded-full bg-[#141517] px-5 text-[13px] font-medium text-[#FAF8F3] hover:bg-[#242629] disabled:opacity-50 transition-colors"
            >
              <span>
                {isSubmitting
                  ? mode === 'login'
                    ? 'Signing in…'
                    : 'Creating account…'
                  : mode === 'login'
                    ? 'Sign In'
                    : 'Create Account & Continue'}
              </span>
              <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </button>
          </form>
        </div>
      </div>
    </div>
  );
}
